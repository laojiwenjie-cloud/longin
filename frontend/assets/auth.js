const API_BASE = window.localStorage.getItem("apiBase") || "http://localhost:8080/api";
const page = document.body.dataset.page;
const canvas = document.querySelector("#particle-canvas");
const ctx = canvas.getContext("2d");
const pointer = { x: 0, y: 0, active: false };
let particles = [];
let width = 0;
let height = 0;
let pixelRatio = 1;

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const targetCount = Math.floor(Math.min(112, Math.max(54, width / 16)));
  particles = Array.from({ length: targetCount }, () => createParticle());
}

function createParticle() {
  const speed = 0.24 + Math.random() * 0.78;
  const angle = Math.random() * Math.PI * 2;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 1 + Math.random() * 2.2,
    hue: page === "admin" && Math.random() > 0.54 ? 43 : Math.random() > 0.55 ? 185 : 285,
  };
}

function drawParticles() {
  ctx.clearRect(0, 0, width, height);

  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < -20 || particle.x > width + 20) particle.vx *= -1;
    if (particle.y < -20 || particle.y > height + 20) particle.vy *= -1;

    if (pointer.active) {
      const dx = pointer.x - particle.x;
      const dy = pointer.y - particle.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 140) {
        const force = (140 - distance) / 140;
        particle.x -= dx * force * 0.018;
        particle.y -= dy * force * 0.018;
      }
    }

    ctx.beginPath();
    ctx.fillStyle = `hsla(${particle.hue}, 100%, 66%, 0.82)`;
    ctx.shadowColor = `hsla(${particle.hue}, 100%, 66%, 0.72)`;
    ctx.shadowBlur = 14;
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
  drawLinks();
  requestAnimationFrame(drawParticles);
}

function drawLinks() {
  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < 118) {
        const alpha = (1 - distance / 118) * 0.32;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(94, 222, 255, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
}

function tokenKey() {
  return `${page}:authToken`;
}

function setAlert(alert, message, type = "error") {
  alert.textContent = message;
  alert.classList.toggle("success", type === "success");
  alert.classList.add("show");
}

function clearAlert(alert) {
  alert.textContent = "";
  alert.classList.remove("show", "success");
}

function setLoading(form, isLoading) {
  const button = form.querySelector(".auth-button");
  button.classList.toggle("loading", isLoading);
  button.disabled = isLoading;
  Array.from(form.elements).forEach((element) => {
    if (element !== button) element.disabled = isLoading;
  });
}

function clearFieldError(field) {
  field.classList.remove("error");
  field.querySelector("small").textContent = "";
}

function setFieldError(field, message) {
  field.classList.add("error");
  field.querySelector("small").textContent = message;
}

function updateFieldState(input) {
  input.closest(".field").classList.toggle("has-value", input.value.trim().length > 0);
}

function validateLogin(form) {
  let valid = true;
  const usernameField = form.elements.username.closest(".field");
  const passwordField = form.elements.password.closest(".field");
  clearFieldError(usernameField);
  clearFieldError(passwordField);

  if (form.elements.username.value.trim().length < 3) {
    setFieldError(usernameField, "账号至少需要 3 个字符。");
    valid = false;
  }
  if (form.elements.password.value.length < 8) {
    setFieldError(passwordField, "密码至少需要 8 位。");
    valid = false;
  }
  return valid;
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "请求失败，请稍后重试。");
  }
  return payload;
}

function showLoginSuccess(data) {
  const card = document.querySelector(".auth-card");
  sessionStorage.setItem(tokenKey(), data.token);
  card.classList.remove("success");
  void card.offsetWidth;
  card.classList.add("success");

  if (page === "admin") {
    document.querySelector("[data-login-form]").hidden = true;
    const panel = document.querySelector("[data-admin-panel]");
    panel.hidden = false;
    panel.querySelector("[data-session-name]").textContent = `${data.user.displayName} · 管理员`;
    loadEmployees();
    return;
  }

  document.querySelector("[data-login-form]").hidden = true;
  const session = document.querySelector("[data-session]");
  session.hidden = false;
  session.querySelector("[data-session-name]").textContent = `${data.user.displayName}，欢迎回来`;
  session.querySelector("[data-session-role]").textContent = `已通过 ${data.user.role} 权限验证。`;
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const alert = form.querySelector("[data-alert]");
  clearAlert(alert);

  if (!validateLogin(form)) {
    setAlert(alert, "请检查高亮字段后再继续。");
    return;
  }

  setLoading(form, true);
  try {
    const path = page === "admin" ? "/auth/admin/login" : "/auth/employee/login";
    const data = await requestJson(path, {
      method: "POST",
      body: JSON.stringify({
        username: form.elements.username.value.trim(),
        password: form.elements.password.value,
      }),
    });
    setAlert(alert, "登录成功，正在建立安全会话。", "success");
    showLoginSuccess(data);
  } catch (error) {
    setAlert(alert, error.message);
  } finally {
    setLoading(form, false);
  }
}

function validateEmployeeForm(form) {
  let valid = true;
  const usernameField = form.elements.username.closest(".field");
  const displayNameField = form.elements.displayName.closest(".field");
  const passwordField = form.elements.password.closest(".field");
  [usernameField, displayNameField, passwordField].forEach(clearFieldError);

  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(form.elements.username.value.trim())) {
    setFieldError(usernameField, "账号需为 3-32 位字母、数字或 ._-。");
    valid = false;
  }
  if (form.elements.displayName.value.trim().length < 2) {
    setFieldError(displayNameField, "姓名至少需要 2 个字符。");
    valid = false;
  }
  if (form.elements.password.value.length < 8) {
    setFieldError(passwordField, "初始密码至少需要 8 位。");
    valid = false;
  }
  return valid;
}

async function createEmployee(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const alert = form.querySelector("[data-employee-alert]");
  const token = sessionStorage.getItem(tokenKey());
  clearAlert(alert);

  if (!validateEmployeeForm(form)) {
    setAlert(alert, "请检查员工账号信息。");
    return;
  }

  setLoading(form, true);
  try {
    const employee = await requestJson("/admin/employees", {
      method: "POST",
      token,
      body: JSON.stringify({
        username: form.elements.username.value.trim(),
        displayName: form.elements.displayName.value.trim(),
        password: form.elements.password.value,
      }),
    });
    setAlert(alert, `员工 ${employee.displayName} 已创建。`, "success");
    form.reset();
    form.querySelectorAll("input").forEach(updateFieldState);
    await loadEmployees();
  } catch (error) {
    setAlert(alert, error.message);
  } finally {
    setLoading(form, false);
  }
}

async function loadEmployees() {
  if (page !== "admin") return;
  const list = document.querySelector("[data-employee-list]");
  const token = sessionStorage.getItem(tokenKey());
  try {
    const employees = await requestJson("/admin/employees", { token });
    if (employees.length === 0) {
      list.innerHTML = "<p>暂无员工账号。</p>";
      return;
    }
    list.innerHTML = employees
      .map(
        (employee) => `
          <div class="employee-item">
            <div>
              <strong>${escapeHtml(employee.displayName)}</strong>
              <span>${escapeHtml(employee.username)}</span>
            </div>
            <span>${escapeHtml(employee.role)}</span>
          </div>
        `,
      )
      .join("");
  } catch (error) {
    list.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function bindPasswordToggles() {
  document.addEventListener("click", (event) => {
    const toggle = event.target.closest(".password-toggle");
    if (!toggle) return;
    const input = toggle.closest(".field").querySelector("input");
    input.type = input.type === "password" ? "text" : "password";
    const visible = input.type === "text";
    toggle.textContent = visible ? "隐藏" : "显示";
    toggle.setAttribute("aria-label", visible ? "隐藏密码" : "显示密码");
    input.focus();
  });
}

function bindFields() {
  document.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      clearFieldError(input.closest(".field"));
      updateFieldState(input);
    });
  });
}

function bindLogout() {
  document.querySelectorAll("[data-logout]").forEach((button) => {
    button.addEventListener("click", () => {
      sessionStorage.removeItem(tokenKey());
      window.location.reload();
    });
  });
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

document.querySelector("[data-login-form]").addEventListener("submit", handleLogin);
document.querySelector("[data-employee-form]")?.addEventListener("submit", createEmployee);
bindPasswordToggles();
bindFields();
bindLogout();
resizeCanvas();
drawParticles();
