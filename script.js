let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

const dateInput = document.getElementById("attendanceDate");

dateInput.value = new Date().toLocaleDateString("en-CA");

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}

function addStudent() {
    let name = document.getElementById("studentName").value.trim();
    let roll = document.getElementById("rollNumber").value.trim();

    if (name === "" || roll === "") {
        alert("Please enter student details");
        return;
    }

    if (students.some(s => s.roll === roll)) {
        alert("Roll number already exists");
        return;
    }

    students.push({
        id: Date.now(),
        name: name,
        roll: roll
    });

    document.getElementById("studentName").value = "";
    document.getElementById("rollNumber").value = "";

    saveData();
    displayStudents();
}

function displayStudents() {
    let list = document.getElementById("studentList");
    list.innerHTML = "";

    let date = dateInput.value;

    students.forEach(student => {
        let status = attendance[date]?.[student.id] || "";

        let div = document.createElement("div");
        div.className = "student";

        let info = document.createElement("h3");
        info.textContent = student.name + " (" + student.roll + ")";

        let statusText = document.createElement("p");
        statusText.textContent = "Status: " + (status || "Not Marked");

        let presentBtn = document.createElement("button");
        presentBtn.className = "present";
        presentBtn.textContent = "Present";
        presentBtn.onclick = () => markAttendance(student.id, "Present");

        let absentBtn = document.createElement("button");
        absentBtn.className = "absent";
        absentBtn.textContent = "Absent";
        absentBtn.onclick = () => markAttendance(student.id, "Absent");

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete";
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deleteStudent(student.id);

        div.append(info, statusText, presentBtn, absentBtn, deleteBtn);
        list.appendChild(div);
    });

    updateStats();
    displayReport();
}

function markAttendance(id, status) {
    let date = dateInput.value;

    if (!date) {
        alert("Please select a date");
        return;
    }

    if (!attendance[date]) {
        attendance[date] = {};
    }

    attendance[date][id] = status;

    saveData();
    displayStudents();
}

function deleteStudent(id) {
    students = students.filter(s => s.id !== id);

    Object.keys(attendance).forEach(date => {
        delete attendance[date][id];
    });

    saveData();
    displayStudents();
}

function updateStats() {
    let date = dateInput.value;
    let records = attendance[date] || {};

    let presentCount = students.filter(
        s => records[s.id] === "Present"
    ).length;

    let absentCount = students.filter(
        s => records[s.id] === "Absent"
    ).length;

    let percentage = students.length
        ? Math.round((presentCount / students.length) * 100)
        : 0;

    document.getElementById("total").textContent = students.length;
    document.getElementById("present").textContent = presentCount;
    document.getElementById("absent").textContent = absentCount;
    document.getElementById("percentage").textContent = percentage + "%";
}

function displayReport() {
    let report = document.getElementById("report");
    report.innerHTML = "";

    students.forEach(student => {
        let count = Object.values(attendance).filter(
            day => day[student.id] === "Present"
        ).length;

        let totalMarked = Object.values(attendance).filter(
            day => day[student.id] === "Present" ||
                   day[student.id] === "Absent"
        ).length;

        let percent = totalMarked
            ? Math.round((count / totalMarked) * 100)
            : 0;

        let p = document.createElement("p");
        p.textContent = student.name + " - " + percent + "% attendance";

        report.appendChild(p);
    });
}

dateInput.addEventListener("change", displayStudents);

displayStudents();
