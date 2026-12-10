const $ = id => document.getElementById(id);
let tasks = [], filter = "all", newest = null;
try { tasks = JSON.parse(localStorage.getItem("tasks")) || []; } catch (e) {}

function save() {
  try { localStorage.setItem("tasks", JSON.stringify(tasks)); } catch (e) {}
  render();
}

function button(label, name, action) {
  const b = document.createElement("button");
  b.textContent = label;
  b.setAttribute("aria-label", name);
  b.onclick = action;
  return b;
}

function render() {
  $("list").innerHTML = "";
  const shown = tasks.filter(t => filter === "all" || (filter === "done") === t.done);
  shown.forEach(t => {
    const li = document.createElement("li");
    li.className = t.priority + (t.done ? " done" : "") + (t.id === newest ? " new" : "");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.setAttribute("aria-label", "Done: " + t.text);
    box.onchange = () => {
      t.done = box.checked;
      if (t.done) confetti(box);
      save();
    };
    const span = document.createElement("span");
    span.textContent = t.text;
    li.append(box, span,
      button("Edit", "Edit task", () => edit(t, span)),
      button("✕", "Delete task", () => { tasks = tasks.filter(x => x !== t); save(); }));
    $("list").append(li);
  });
  newest = null;

  const done = tasks.filter(t => t.done).length;
  const left = tasks.length - done;
  $("status").textContent = !tasks.length ? "Your list is clear." :
    left ? `${left} to go, ${done} done` : "Everything is done. Nice work! 🎉";
  $("fill").style.width = tasks.length ? (done / tasks.length * 100) + "%" : "0";
  $("empty").textContent = shown.length ? "" :
    filter === "done" ? "Tick a task and it shows up here." : "Nothing here. Add a task above.";
  $("clear").hidden = !done;
  document.querySelectorAll("nav button").forEach(b =>
    b.setAttribute("aria-pressed", b.dataset.f === filter));
}

function edit(task, span) {
  const field = document.createElement("input");
  field.value = task.text;
  field.maxLength = 120;
  field.style.cssText = "flex:1;min-width:0";
  field.setAttribute("aria-label", "Edit task text");
  span.replaceWith(field);
  field.focus();
  field.onblur = () => { task.text = field.value.trim() || task.text; setTimeout(save); };
  field.onkeydown = e => { if (e.key === "Enter") field.blur(); };
}

function confetti(el) {
  const r = el.getBoundingClientRect();
  const colors = ["#ff4fa3", "#d7ff3f", "#4fd8ff", "#3d2bff"];
  for (let i = 0; i < 30; i++) {
    const c = document.createElement("i");
    c.className = "bit";
    c.style.cssText = `left:${r.left}px;top:${r.top}px;background:${colors[i % 4]};--x:${Math.random() * 300 - 100}px;--y:${Math.random() * 300 - 150}px`;
    document.body.append(c);
    setTimeout(() => c.remove(), 900);
  }
}

$("form").onsubmit = e => {
  e.preventDefault();
  const text = $("text").value.trim();
  if (!text) return;
  newest = Date.now();
  tasks.unshift({ id: newest, text, priority: $("priority").value, done: false });
  filter = "all";
  $("text").value = "";
  save();
};
document.querySelectorAll("nav button").forEach(b =>
  b.onclick = () => { filter = b.dataset.f; render(); });
$("clear").onclick = () => { tasks = tasks.filter(t => !t.done); save(); };
render();
