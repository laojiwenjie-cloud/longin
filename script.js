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

  const targetCount = Math.floor(Math.min(110, Math.max(52, width / 16)));
  particles = Array.from({ length: targetCount }, () => createParticle());
}

function createParticle() {
  const speed = 0.25 + Math.random() * 0.8;
  const angle = Math.random() * Math.PI * 2;

  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 1 + Math.random() * 2.2,
    hue: Math.random() > 0.55 ? 185 : 285,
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

const form = document.querySelector("#auth-form");
const card = document.querySelector(".login-card");
const title = document.querySelector("#form-title");
const subtitle = document.querySelector("#form-subtitle");
const alertBox = document.querySelector("#form-alert");
const submitButton = form.querySelector(".login-button");
const submitText = submitButton.querySelector(".button-text");
const modePrompt = document.querySelector("#mode-prompt");
const rememberRow = document.querySelector(".form-row");
const fields = {
  account: form.elements.account.closest(".field"),
  email: form.elements.email.closest(".field"),
  password: form.elements.password.closest(".field"),
  confirmPassword: form.elements.confirmPassword.closest(".field"),
};

const modes = {
  login: {
    title: "欢迎回来",
    subtitle: "登录控制台，继续管理你的数字空间。",
    button: "进入系统",
    prompt: '没有账号？<button class="link-button" type="button" data-mode="register">申请访问权限</button>',
    visibleFields: ["account", "password"],
    showRemember: true,
  },
  register: {
    title: "创建访问权限",
    subtitle: "填写账户信息，建立你的安全身份档案。",
    button: "提交申请",
    prompt: '已有账号？<button class="link-button" type="button" data-mode="login">返回登录</button>',
    visibleFields: ["account", "email", "password", "confirmPassword"],
    showRemember: false,
  },
  forgot: {
    title: "重置密码",
    subtitle: "输入账号或邮箱，我们将发送安全验证链接。",
    button: "发送验证链接",
    prompt: '想起密码了？<button class="link-button" type="button" data-mode="login">返回登录</button>',
    visibleFields: ["account"],
    showRemember: false,
  },
};

let currentMode = "login";

function setMode(mode) {
  currentMode = mode;
  const config = modes[mode];

  title.textContent = config.title;
  subtitle.textContent = config.subtitle;
  submitText.textContent = config.button;
  modePrompt.innerHTML = config.prompt;
  rememberRow.hidden = !config.showRemember;
  form.reset();
  form.querySelectorAll(".password-field input").forEach((input) => {
    input.type = "password";
  });

  Object.entries(fields).forEach(([name, field]) => {
    field.hidden = !config.visibleFields.includes(name);
    clearFieldError(field);
    updateFieldValueState(field);
  });

  clearAlert();
  syncPasswordButtons();
}

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.classList.toggle("success", type === "success");
  alertBox.classList.add("show");
}

function clearAlert() {
  alertBox.textContent = "";
  alertBox.classList.remove("show", "success");
}

function setFieldError(field, message) {
  field.classList.add("error");
  field.querySelector("small").textContent = message;
}

function clearFieldError(field) {
  field.classList.remove("error");
  field.querySelector("small").textContent = "";
}

function updateFieldValueState(field) {
  const input = field.querySelector("input");
  field.classList.toggle("has-value", input.value.trim().length > 0);
}

function validateForm() {
  let isValid = true;
  const account = form.elements.account.value.trim();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const confirmPassword = form.elements.confirmPassword.value;

  Object.values(fields).forEach(clearFieldError);

  if (modes[currentMode].visibleFields.includes("account") && account.length < 3) {
    setFieldError(fields.account, "账号至少需要 3 个字符。");
    isValid = false;
  }

  if (currentMode === "register" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(fields.email, "请输入有效的邮箱地址。");
    isValid = false;
  }

  if (["login", "register"].includes(currentMode) && password.length < 6) {
    setFieldError(fields.password, "密码至少需要 6 位。");
    isValid = false;
  }

  if (currentMode === "register" && password !== confirmPassword) {
    setFieldError(fields.confirmPassword, "两次输入的密码不一致。");
    isValid = false;
  }

  if (!isValid) {
    showAlert("请检查高亮字段后再继续。");
  }

  return isValid;
}

function setLoading(isLoading) {
  submitButton.classList.toggle("loading", isLoading);
  submitButton.disabled = isLoading;
  Array.from(form.elements).forEach((element) => {
    if (element !== submitButton) element.disabled = isLoading;
  });
}

function completeSuccess(message) {
  clearAlert();
  showAlert(message, "success");
  card.classList.remove("success");
  void card.offsetWidth;
  card.classList.add("success");
}

function syncPasswordButtons() {
  form.querySelectorAll(".password-field").forEach((field) => {
    const input = field.querySelector("input");
    const button = field.querySelector(".password-toggle");
    const isVisible = input.type === "text";
    button.textContent = isVisible ? "隐藏" : "显示";
    button.setAttribute("aria-label", isVisible ? "隐藏密码" : "显示密码");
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

form.addEventListener("input", (event) => {
  const field = event.target.closest(".field");
  if (!field) return;
  clearFieldError(field);
  clearAlert();
  updateFieldValueState(field);
});

form.addEventListener("click", (event) => {
  const toggle = event.target.closest(".password-toggle");
  if (!toggle) return;

  const input = toggle.closest(".field").querySelector("input");
  input.type = input.type === "password" ? "text" : "password";
  syncPasswordButtons();
  input.focus();
});

document.addEventListener("click", (event) => {
  const modeButton = event.target.closest("[data-mode]");
  if (!modeButton) return;
  setMode(modeButton.dataset.mode);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert();

  if (!validateForm()) return;

  setLoading(true);

  window.setTimeout(() => {
    setLoading(false);

    if (currentMode === "forgot") {
      completeSuccess("验证链接已发送，请检查你的邮箱或安全消息。");
      return;
    }

    if (currentMode === "register") {
      completeSuccess("申请已提交，管理员审核后会通知你。");
      return;
    }

    const account = form.elements.account.value.trim().toLowerCase();
    if (account === "error" || account === "test@error.com") {
      showAlert("账号或密码不正确，请重新输入。");
      return;
    }

    completeSuccess("登录成功，正在建立安全会话。");
  }, 1000);
});

resizeCanvas();
setMode("login");
drawParticles();
