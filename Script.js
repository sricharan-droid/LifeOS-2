
document.addEventListener("DOMContentLoaded", () => {
  // =====================================
  // LIFE OS — COMPLETE JAVASCRIPT
  // =====================================

  const $ = id => document.getElementById(id);

  const KEYS = {
    tasks: "lifeos-tasks",
    workouts: "lifeos-workouts",
    water: "lifeos-water",
    sleep: "lifeos-sleep",
    notes: "lifeos-notes"
  };

  function load(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const today = getDateKey();

  let tasks = load(KEYS.tasks, []);
  let workouts = load(KEYS.workouts, {});
  let water = load(KEYS.water, {});
  let sleep = load(KEYS.sleep, {});

  if (!Array.isArray(tasks)) tasks = [];
  if (typeof workouts !== "object" || workouts === null) workouts = {};
  if (typeof water !== "object" || water === null) water = {};
  if (typeof sleep !== "object" || sleep === null) sleep = {};

  // =====================================
  // DATE
  // =====================================

  if ($("today-date")) {
    $("today-date").textContent = new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  // =====================================
  // TASK MANAGER
  // =====================================

  function renderTasks() {
    const list = $("task-list");
    if (!list) return;

    list.innerHTML = "";

    const todaysTasks = tasks.filter(t => t.date === today);

    todaysTasks.forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item";

      const label = document.createElement("label");
      label.className = "task-label";

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = task.completed;

      check.addEventListener("change", () => {
        task.completed = check.checked;
        save(KEYS.tasks, tasks);
        renderTasks();
        updateDashboard();
        renderHistory();
      });

      const text = document.createElement("span");
      text.textContent = task.text;

      if (task.completed) {
        text.style.textDecoration = "line-through";
        text.style.opacity = "0.5";
      }

      label.append(check, text);

      const priority = document.createElement("small");
      priority.textContent = task.priority || "medium";

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Delete task");

      remove.addEventListener("click", () => {
        tasks = tasks.filter(t => t.id !== task.id);
        save(KEYS.tasks, tasks);
        renderTasks();
        updateDashboard();
        renderHistory();
      });

      item.append(label, priority, remove);
      list.appendChild(item);
    });

    const completed = todaysTasks.filter(t => t.completed).length;
    const total = todaysTasks.length;

    if ($("task-count")) {
      $("task-count").textContent = `${completed}/${total}`;
    }

    if ($("progress-text")) {
      $("progress-text").textContent =
        `${completed} of ${total} tasks completed`;
    }

    if ($("progress-fill")) {
      $("progress-fill").style.width =
        `${total ? completed / total * 100 : 0}%`;
    }
  }

  function addTask() {
    const input = $("task-input");
    if (!input || !input.value.trim()) return;

    tasks.push({
      id: Date.now(),
      text: input.value.trim(),
      completed: false,
      priority: $("task-priority")?.value || "medium",
      date: today
    });

    save(KEYS.tasks, tasks);
    input.value = "";
    renderTasks();
    updateDashboard();
    renderHistory();
  }

  $("add-task")?.addEventListener("click", addTask);

  $("task-input")?.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
  });

  // =====================================
  // GYM — PUSH PULL LEGS
  // =====================================

  const schedule = {
    0: "Rest Day",
    1: "Push Day",
    2: "Pull Day",
    3: "Leg Day",
    4: "Push Day",
    5: "Pull Day",
    6: "Rest Day"
  };

  const exercises = {
    "Push Day": [
      "Chest Press",
      "Shoulder Press",
      "Incline Dumbbell Press",
      "Lateral Raises",
      "Triceps Pushdown"
    ],
    "Pull Day": [
      "Lat Pulldown",
      "Seated Cable Row",
      "Face Pull",
      "Dumbbell Curl",
      "Hammer Curl"
    ],
    "Leg Day": [
      "Squats",
      "Leg Press",
      "Leg Curl",
      "Calf Raises"
    ],
    "Rest Day": []
  };

  function getWorkout() {
    if (!workouts[today]) {
      const name = schedule[new Date().getDay()];
      workouts[today] = {
        name,
        exercises: exercises[name].map(exercise => ({
          name: exercise,
          completed: false,
          sets: "",
          reps: "",
          weight: ""
        }))
      };
    }

    return workouts[today];
  }

  function renderWorkout() {
    const list = $("workout-list");
    if (!list) return;

    const workout = getWorkout();

    if ($("workout-day")) {
      $("workout-day").textContent =
        new Date().toLocaleDateString("en-IN", { weekday: "long" });
    }

    if ($("workout-name")) {
      $("workout-name").textContent = workout.name;
    }

    list.innerHTML = "";

    if (workout.exercises.length === 0) {
      list.textContent = "Rest and recover today 🌿";
    }

    workout.exercises.forEach(exercise => {
      const card = document.createElement("div");
      card.className = "exercise-card";

      const label = document.createElement("label");
      label.className = "exercise-heading";

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = exercise.completed;

      check.addEventListener("change", () => {
        exercise.completed = check.checked;
        save(KEYS.workouts, workouts);
        renderWorkout();
        updateDashboard();
      });

      const name = document.createElement("strong");
      name.textContent = exercise.name;

      label.append(check, name);

      const fields = document.createElement("div");
      fields.className = "exercise-inputs";

      ["sets", "reps", "weight"].forEach(field => {
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = field[0].toUpperCase() + field.slice(1);
        input.value = exercise[field] || "";

        input.addEventListener("input", () => {
          exercise[field] = input.value;
          save(KEYS.workouts, workouts);
        });

        fields.appendChild(input);
      });

      card.append(label, fields);
      list.appendChild(card);
    });

    const done = workout.exercises.filter(e => e.completed).length;

    if ($("workout-progress")) {
      $("workout-progress").textContent =
        workout.exercises.length
          ? `${done}/${workout.exercises.length} exercises completed`
          : "Rest day";
    }

    save(KEYS.workouts, workouts);
  }

  // =====================================
  // HYDRATION
  // =====================================

  function waterAmount() {
    return Number(water[today]) || 0;
  }

  function renderWater() {
    const amount = waterAmount();

    if ($("water-total")) {
      $("water-total").textContent = `${amount} ml`;
    }

    if ($("water-fill")) {
      // Visual scale only; not a required drinking target.
      $("water-fill").style.width =
        `${Math.min(amount / 2000 * 100, 100)}%`;
    }

    if ($("water-progress")) {
      $("water-progress").textContent =
        "Keep track of your water throughout the day";
    }
  }

  function addWater(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;

    water[today] = waterAmount() + Math.round(amount);
    save(KEYS.water, water);

    renderWater();
    updateDashboard();
    renderHistory();
  }

  $("add-bottle")?.addEventListener("click", () => {
    addWater(1000);
  });

  $("add-custom-water")?.addEventListener("click", () => {
    const input = $("custom-water");
    if (!input) return;

    const amount = Number(input.value);
    if (!Number.isFinite(amount) || amount <= 0) return;

    addWater(amount);
    input.value = "";
  });

  // =====================================
  // SLEEP TRACKER
  // =====================================

  function renderSleep() {
    const record = sleep[today];

    if (record) {
      if ($("sleep-duration")) {
        $("sleep-duration").textContent = `${record.duration} hours`;
      }

      if ($("sleep-message")) {
        $("sleep-message").textContent = "Sleep record saved 🌙";
      }

      if ($("sleep-bedtime")) {
        $("sleep-bedtime").value = record.bedtime;
      }

      if ($("sleep-waketime")) {
        $("sleep-waketime").value = record.waketime;
      }
    } else {
      if ($("sleep-duration")) {
        $("sleep-duration").textContent = "--";
      }

      if ($("sleep-message")) {
        $("sleep-message").textContent = "Enter your sleep and wake-up times.";
      }
    }
  }

  $("save-sleep")?.addEventListener("click", () => {
    const bed = $("sleep-bedtime")?.value;
    const wake = $("sleep-waketime")?.value;

    if (!bed || !wake) {
      if ($("sleep-message")) {
        $("sleep-message").textContent = "Enter both times first.";
      }
      return;
    }

    const [bh, bm] = bed.split(":").map(Number);
    const [wh, wm] = wake.split(":").map(Number);

    let start = bh * 60 + bm;
    let end = wh * 60 + wm;

    if (end <= start) end += 1440;

    const duration = ((end - start) / 60).toFixed(1);

    sleep[today] = {
      bedtime: bed,
      waketime: wake,
      duration
    };

    save(KEYS.sleep, sleep);
    renderSleep();
    updateDashboard();
    renderHistory();
  });

  // =====================================
  // QUICK NOTES
  // =====================================

  const notesInput = $("notes-input");
  const notesStatus = $("notes-status");

  if (notesInput) {
    notesInput.value = localStorage.getItem(KEYS.notes) || "";
  }

  $("save-notes")?.addEventListener("click", () => {
    if (!notesInput) return;

    localStorage.setItem(KEYS.notes, notesInput.value);

    if (notesStatus) {
      notesStatus.textContent = "Your notes have been saved 🌿";
    }
  });

  // =====================================
  // DASHBOARD
  // =====================================

  function updateDashboard() {
    const todaysTasks = tasks.filter(t => t.date === today);
    const completed = todaysTasks.filter(t => t.completed).length;

    if ($("dash-tasks")) {
      $("dash-tasks").textContent =
        `${completed}/${todaysTasks.length}`;
    }

    if ($("dash-water")) {
      $("dash-water").textContent = `${waterAmount()} ml`;
    }

    if ($("dash-sleep")) {
      $("dash-sleep").textContent =
        sleep[today] ? `${sleep[today].duration} hrs` : "--";
    }

    if ($("dash-workout")) {
      const workout = workouts[today];

      if (!workout) {
        $("dash-workout").textContent = "--";
      } else if (!workout.exercises.length) {
        $("dash-workout").textContent = "Rest day";
      } else {
        const done = workout.exercises.filter(e => e.completed).length;
        $("dash-workout").textContent =
          `${done}/${workout.exercises.length}`;
      }
    }
  }

  // =====================================
  // WEEKLY HISTORY
  // =====================================

  function renderHistory() {
    const history = $("weekly-history");
    if (!history) return;

    history.innerHTML = "";

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const key = getDateKey(date);
      const dayTasks = tasks.filter(t => t.date === key);
      const done = dayTasks.filter(t => t.completed).length;

      const row = document.createElement("div");
      row.className = "history-item";

      const day = document.createElement("span");
      day.textContent = date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric"
      });

      const info = document.createElement("span");
      info.textContent =
        `Tasks ${done}/${dayTasks.length} · Water ${water[key] || 0} ml · Sleep ${sleep[key] ? sleep[key].duration + " hrs" : "--"}`;

      row.append(day, info);
      history.appendChild(row);
    }
  }

  // =====================================
  // SEVEN-DAY STORAGE
  // =====================================

  function cleanOldData() {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);
    const cutoffKey = getDateKey(cutoff);

    tasks = tasks.filter(t => t.date >= cutoffKey);

    [workouts, water, sleep].forEach(record => {
      Object.keys(record).forEach(key => {
        if (key < cutoffKey) delete record[key];
      });
    });

    save(KEYS.tasks, tasks);
    save(KEYS.workouts, workouts);
    save(KEYS.water, water);
    save(KEYS.sleep, sleep);
  }

  // =====================================
  // START EVERYTHING
  // =====================================

  cleanOldData();
  renderTasks();
  renderWorkout();
  renderWater();
  renderSleep();
  renderHistory();
  updateDashboard();

  console.log("Life OS is ready!");
  // REGISTER OFFLINE SERVICE WORKER
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => console.log("Life OS offline mode registered!"))
    .catch(error => console.error("Service worker error:", error));
}
});
