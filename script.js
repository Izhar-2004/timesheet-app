let entries = JSON.parse(localStorage.getItem("timesheetEntries")) || [];
let editIndex = -1;

const taskInput = document.getElementById("task");
const hoursInput = document.getElementById("hours");
const remarksInput = document.getElementById("remarks");
const entriesBody = document.getElementById("entriesBody");
const totalHoursEl = document.getElementById("totalHours");

function addEntry() {
  const task = taskInput.value.trim();
  const hours = hoursInput.value.trim();
  const remarks = remarksInput.value.trim() || "No Remarks";
  const date = new Date().toLocaleDateString();

  if (!task) { showMessage("Please enter task name"); return; }
  if (!hours || isNaN(hours) || Number(hours) <= 0) { showMessage("Enter valid hours"); return; }

  const newEntry = { task, hours, remarks, date };

  if (editIndex === -1) {
    entries.push(newEntry);
  } else {
    entries[editIndex] = newEntry;
    editIndex = -1;
    document.getElementById("addBtn").innerText = "Add Entry";
  }

  saveEntries();
  renderEntries();
  clearForm();
}

function renderEntries() {
  entriesBody.innerHTML = "";
  let total = 0;

  entries.forEach((e, i) => {
    total += Number(e.hours);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${e.task}</td>
      <td>${e.hours}</td>
      <td>${e.remarks}</td>
      <td>${e.date}</td>
      <td>
        <button onclick="editEntry(${i})">Edit</button>
        <button onclick="deleteEntry(${i})">Delete</button>
      </td>
    `;
    entriesBody.appendChild(row);
  });

  totalHoursEl.innerText = `Total Hours This Week: ${total}`;
  updateChart();
}

function clearForm() {
  taskInput.value = "";
  hoursInput.value = "";
  remarksInput.value = "";
}

function editEntry(i) {
  const e = entries[i];
  taskInput.value = e.task;
  hoursInput.value = e.hours;
  remarksInput.value = e.remarks;
  editIndex = i;
  document.getElementById("addBtn").innerText = "Update Entry";
}

function deleteEntry(i) {
  entries.splice(i, 1);
  saveEntries();
  renderEntries();
}

function saveEntries() {
  localStorage.setItem("timesheetEntries", JSON.stringify(entries));
}

function showMessage(msg) {
  const el = document.getElementById("error") || createMessageElement();
  el.textContent = msg;
  el.style.opacity = 1;
  setTimeout(() => { el.style.opacity = 0; el.textContent = ""; }, 2500);
}

function createMessageElement() {
  const p = document.createElement("p");
  p.id = "error";
  p.className = "error";
  document.querySelector(".container").prepend(p);
  return p;
}

// Chart.js
const ctx = document.getElementById("hoursChart").getContext("2d");
let chart = null;

function updateChart() {
  const labels = entries.map(e => e.task);
  const data = entries.map(e => Number(e.hours));

  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Hours Worked",
        data,
        backgroundColor: "rgba(0, 123, 255, 0.6)",
        borderColor: "rgba(0, 123, 255, 1)",
        borderWidth: 1
      }]
    },
    options: { scales: { y: { beginAtZero: true } } }
  });
}

// initial render
renderEntries();


