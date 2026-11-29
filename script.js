
/* ACADEMIC YEAR SETTINGS */

const START_YEAR = 2026;
const START_MONTH = 6;  // July (January = 0)

const ACADEMIC_START = "2026-07-01";
const ACADEMIC_END = "2027-06-30";

const MONTHS = [
    "July 2026",
    "August 2026",
    "September 2026",
    "October 2026",
    "November 2026",
    "December 2026",
    "January 2027",
    "February 2027",
    "March 2027",
    "April 2027",
    "May 2027",
    "June 2027"
];

/* LOAD SAVED DATA */

let data = JSON.parse(
    localStorage.getItem("kietAnnualAttendance")
) || {
    students: [],
    attendance: {}
};

/* SAVE DATA */

function saveData() {

    localStorage.setItem(
        "kietAnnualAttendance",
        JSON.stringify(data)
    );

}

/* GET TODAY'S DATE */

function getToday() {

    let d = new Date();

    let year = d.getFullYear();

    let month = String(d.getMonth() + 1).padStart(2, "0");

    let day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

/* CHECK ACADEMIC YEAR DATE */

function isValidDate(date) {

    return date >= ACADEMIC_START &&
           date <= ACADEMIC_END;

}

/* GET SELECTED DATE */

function selectedDate() {

    return document.getElementById(
        "attendanceDate"
    ).value;

}

/* GET STUDENT STATUS */

function getStatus(id, date) {

    if (!data.attendance[date]) {
        return "Not Marked";
    }

    return data.attendance[date][id] || "Not Marked";

}

/* ADD STUDENT */

function addStudent() {

    let input = document.getElementById("studentName");

    let name = input.value.trim();

    if (name === "") {

        alert("Please enter student name!");

        return;

    }

    let exists = data.students.some(student =>
        student.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {

        alert("Student already exists!");

        return;

    }

    data.students.push({

        id: Date.now().toString() +
            Math.random().toString(16).slice(2),

        name: name

    });

    input.value = "";

    saveData();

    renderAll();

}

/* MARK ATTENDANCE */

function markAttendance(id, status) {

    let date = selectedDate();

    if (!isValidDate(date)) {

        alert("Please select a date within July 2026 - June 2027.");

        return;

    }

    if (!data.attendance[date]) {

        data.attendance[date] = {};

    }

    data.attendance[date][id] = status;

    saveData();

    renderAll();

}

/* REMOVE STUDENT */

function removeStudent(id) {

    let confirmDelete = confirm(
        "Remove this student and their attendance history?"
    );

    if (!confirmDelete) {
        return;
    }

    data.students = data.students.filter(
        student => student.id !== id
    );

    Object.keys(data.attendance).forEach(date => {

        delete data.attendance[date][id];

    });

    saveData();

    renderAll();

}

/* STUDENT ATTENDANCE CALCULATION */

function getStudentStats(id, start, end) {

    let present = 0;

    let absent = 0;

    Object.keys(data.attendance).forEach(date => {

        if (date >= start && date <= end) {

            let status = getStatus(id, date);

            if (status === "Present") {
                present++;
            }

            if (status === "Absent") {
                absent++;
            }

        }

    });

    let marked = present + absent;

    let percentage = marked === 0
        ? 0
        : Math.round((present / marked) * 100);

    return {
        present,
        absent,
        marked,
        percentage
    };

}

/* GET MONTH DATE RANGE */

function getMonthRange(index) {

    let year = START_YEAR;

    let month = START_MONTH + index;

    year += Math.floor(month / 12);

    month = month % 12;

    let start = `${year}-${String(month + 1).padStart(2, "0")}-01`;

    let lastDay = new Date(year, month + 1, 0).getDate();

    let end = `${year}-${String(month + 1).padStart(2, "0")}-${lastDay}`;

    return { start, end };

}

/* DAILY ATTENDANCE TABLE */

function renderDailyTable() {

    let table = document.getElementById("studentTable");

    let search = document.getElementById(
        "searchInput"
    ).value.toLowerCase();

    let filter = document.getElementById(
        "statusFilter"
    ).value;

    let date = selectedDate();

    table.innerHTML = "";

    let count = 0;

    data.students.forEach((student, index) => {

        let status = getStatus(student.id, date);

        if (!student.name.toLowerCase().includes(search)) {
            return;
        }

        if (filter !== "All" && filter !== status) {
            return;
        }

        count++;

        let stats = getStudentStats(
            student.id,
            ACADEMIC_START,
            ACADEMIC_END
        );

        let row = document.createElement("tr");

        let serial = document.createElement("td");
        serial.textContent = index + 1;

        let name = document.createElement("td");
        name.textContent = student.name;

        let statusCell = document.createElement("td");

        let statusSpan = document.createElement("span");

        statusSpan.className = "status " +
            (status === "Present"
                ? "status-present"
                : status === "Absent"
                    ? "status-absent"
                    : "status-not");

        statusSpan.textContent = status;

        statusCell.appendChild(statusSpan);

        let actionCell = document.createElement("td");

        let presentBtn = document.createElement("button");

        presentBtn.className = "present-btn";
        presentBtn.textContent = "Present";

        presentBtn.addEventListener("click", () => {
            markAttendance(student.id, "Present");
        });

        let absentBtn = document.createElement("button");

        absentBtn.className = "absent-btn";
        absentBtn.textContent = "Absent";

        absentBtn.addEventListener("click", () => {
            markAttendance(student.id, "Absent");
        });

        actionCell.append(presentBtn, absentBtn);

        let percentageCell = document.createElement("td");

        percentageCell.textContent =
            stats.percentage + "%";

        let removeCell = document.createElement("td");

        let removeBtn = document.createElement("button");

        removeBtn.className = "remove-btn";
        removeBtn.textContent = "Remove";

        removeBtn.addEventListener("click", () => {
            removeStudent(student.id);
        });

        removeCell.appendChild(removeBtn);

        row.append(
            serial,
            name,
            statusCell,
            actionCell,
            percentageCell,
            removeCell
        );

        table.appendChild(row);

    });

    document.getElementById("emptyMessage").style.display =
        count === 0 ? "block" : "none";

}

/* DAILY SUMMARY */

function renderDailySummary() {

    let date = selectedDate();

    let present = 0;

    let absent = 0;

    data.students.forEach(student => {

        let status = getStatus(student.id, date);

        if (status === "Present") {
            present++;
        }

        if (status === "Absent") {
            absent++;
        }

    });

    let marked = present + absent;

    let rate = marked === 0
        ? 0
        : Math.round((present / marked) * 100);

    document.getElementById("totalCount").textContent =
        data.students.length;

    document.getElementById("presentCount").textContent =
        present;

    document.getElementById("absentCount").textContent =
        absent;

    document.getElementById("dailyRate").textContent =
        rate + "%";

    document.getElementById("selectedDateLabel").textContent =
        "Attendance date: " + date;

}

/* MONTH DROPDOWN */

function setupMonthDropdown() {

    let select = document.getElementById("monthSelect");

    select.innerHTML = "";

    MONTHS.forEach((month, index) => {

        let option = document.createElement("option");

        option.value = index;

        option.textContent = month;

        select.appendChild(option);

    });

    let now = getToday();

    let currentIndex = MONTHS.findIndex((month, index) => {

        let range = getMonthRange(index);

        return now >= range.start && now <= range.end;

    });

    select.value = currentIndex >= 0 ? currentIndex : 0;

}

/* MONTHLY REPORT */

function renderMonthlyReport() {

    let index = Number(
        document.getElementById("monthSelect").value
    );

    let range = getMonthRange(index);

    let totalPresent = 0;

    let totalAbsent = 0;

    let table = document.getElementById("monthlyTable");

    table.innerHTML = "";

    data.students.forEach(student => {

        let stats = getStudentStats(
            student.id,
            range.start,
            range.end
        );

        totalPresent += stats.present;

        totalAbsent += stats.absent;

        let row = document.createElement("tr");

        let values = [
            student.name,
            stats.present,
            stats.absent,
            stats.percentage + "%"
        ];

        values.forEach(value => {

            let cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        table.appendChild(row);

    });

    let marked = totalPresent + totalAbsent;

    let rate = marked === 0
        ? 0
        : Math.round((totalPresent / marked) * 100);

    document.getElementById("monthPresent").textContent =
        totalPresent;

    document.getElementById("monthAbsent").textContent =
        totalAbsent;

    document.getElementById("monthMarked").textContent =
        marked;

    document.getElementById("monthRate").textContent =
        rate + "%";

}

/* YEARLY REPORT */

function renderYearlyReport() {

    let totalPresent = 0;

    let totalAbsent = 0;

    let monthTable = document.getElementById(
        "yearlyMonthTable"
    );

    let studentTable = document.getElementById(
        "yearlyStudentTable"
    );

    monthTable.innerHTML = "";

    studentTable.innerHTML = "";

    // MONTH-WISE REPORT

    MONTHS.forEach((month, index) => {

        let range = getMonthRange(index);

        let present = 0;

        let absent = 0;

        data.students.forEach(student => {

            let stats = getStudentStats(
                student.id,
                range.start,
                range.end
            );

            present += stats.present;

            absent += stats.absent;

        });

        totalPresent += present;

        totalAbsent += absent;

        let marked = present + absent;

        let rate = marked === 0
            ? 0
            : Math.round((present / marked) * 100);

        let row = document.createElement("tr");

        [
            month,
            present,
            absent,
            marked,
            rate + "%"
        ].forEach(value => {

            let cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        monthTable.appendChild(row);

    });

    // STUDENT-WISE YEARLY REPORT

    data.students.forEach(student => {

        let stats = getStudentStats(
            student.id,
            ACADEMIC_START,
            ACADEMIC_END
        );

        let remark = stats.marked === 0
            ? "No Records"
            : stats.percentage < 75
                ? "Low Attendance"
                : "Good Attendance";

        let row = document.createElement("tr");

        let values = [
            student.name,
            stats.present,
            stats.absent,
            stats.marked,
            stats.percentage + "%",
            remark
        ];

        values.forEach((value, index) => {

            let cell = document.createElement("td");

            cell.textContent = value;

            if (index === 5) {

                cell.className =
                    remark === "Low Attendance"
                        ? "warning"
                        : remark === "Good Attendance"
                            ? "good"
                            : "";

            }

            row.appendChild(cell);

        });

        studentTable.appendChild(row);

    });

    // YEARLY SUMMARY

    let marked = totalPresent + totalAbsent;

    let rate = marked === 0
        ? 0
        : Math.round((totalPresent / marked) * 100);

    document.getElementById("yearPresent").textContent =
        totalPresent;

    document.getElementById("yearAbsent").textContent =
        totalAbsent;

    document.getElementById("yearMarked").textContent =
        marked;

    document.getElementById("yearRate").textContent =
        rate + "%";

}

/* CSV DOWNLOAD HELPER */

function downloadCSV(filename, rows) {

    let csv = rows.map(row =>

        row.map(value => {

            let text = String(value).replace(/"/g, '""');

            return `"${text}"`;

        }).join(",")

    ).join("\n");

    let blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    let url = URL.createObjectURL(blob);

    let link = document.createElement("a");

    link.href = url;

    link.download = filename;

    link.click();

    URL.revokeObjectURL(url);

}

/* DOWNLOAD DAILY REPORT */

function downloadDailyReport() {

    let date = selectedDate();

    let rows = [
        ["Student Name", "Date", "Attendance"]
    ];

    data.students.forEach(student => {

        rows.push([
            student.name,
            date,
            getStatus(student.id, date)
        ]);

    });

    downloadCSV("KIET_Daily_" + date + ".csv", rows);

}

/* DOWNLOAD MONTHLY REPORT */

function downloadMonthlyReport() {

    let index = Number(
        document.getElementById("monthSelect").value
    );

    let range = getMonthRange(index);

    let rows = [
        ["Student Name", "Present", "Absent", "Attendance Percentage"]
    ];

    data.students.forEach(student => {

        let stats = getStudentStats(
            student.id,
            range.start,
            range.end
        );

        rows.push([
            student.name,
            stats.present,
            stats.absent,
            stats.percentage + "%"
        ]);

    });

    downloadCSV(
        "KIET_Monthly_" + MONTHS[index].replace(" ", "_") + ".csv",
        rows
    );

}

/* DOWNLOAD YEARLY REPORT */

function downloadYearlyReport() {

    let rows = [
        [
            "Student Name",
            "Present",
            "Absent",
            "Total Marked",
            "Attendance Percentage",
            "Remark"
        ]
    ];

    data.students.forEach(student => {

        let stats = getStudentStats(
            student.id,
            ACADEMIC_START,
            ACADEMIC_END
        );

        let remark = stats.marked === 0
            ? "No Records"
            : stats.percentage < 75
                ? "Low Attendance"
                : "Good Attendance";

        rows.push([
            student.name,
            stats.present,
            stats.absent,
            stats.marked,
            stats.percentage + "%",
            remark
        ]);

    });

    downloadCSV("KIET_Annual_Report_2026_27.csv", rows);

}

/* GO TO TODAY */

function goToToday() {

    let date = getToday();

    if (!isValidDate(date)) {

        alert("Today is outside the selected academic year.");

        return;

    }

    document.getElementById("attendanceDate").value = date;

    renderAll();

}

/* MAIN RENDER FUNCTION */

function renderAll() {

    renderDailyTable();

    renderDailySummary();

    renderMonthlyReport();

    renderYearlyReport();

}

/* INITIALIZE WEBSITE */

let today = getToday();

let dateInput = document.getElementById("attendanceDate");

dateInput.min = ACADEMIC_START;

dateInput.max = ACADEMIC_END;

dateInput.value = isValidDate(today)
    ? today
    : ACADEMIC_START;

dateInput.addEventListener("change", function() {

    if (!isValidDate(this.value)) {

        alert("Please select a date between July 2026 and June 2027.");

        this.value = ACADEMIC_START;

    }

    renderAll();

});

setupMonthDropdown();

renderAll();
