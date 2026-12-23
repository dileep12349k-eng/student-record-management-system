const studentForm = document.getElementById("studentForm");

const usnInput = document.getElementById("usn");
const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const departmentInput = document.getElementById("department");
const emailInput = document.getElementById("email");

const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("search");

const usnError = document.getElementById("usnError");
const nameError = document.getElementById("nameError");
const ageError = document.getElementById("ageError");
const departmentError = document.getElementById("departmentError");
const emailError = document.getElementById("emailError");

// Validation patterns
const usnPattern = /^1KS\d{2}[A-Z]{2}\d{3}$/;
const namePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Load valid records from Local Storage
let students = [];

try {
    const savedStudents = JSON.parse(
        localStorage.getItem("students")
    ) || [];

    if (Array.isArray(savedStudents)) {
        const validStudents = savedStudents.filter(student =>
            student &&
            typeof student.usn === "string" &&
            usnPattern.test(student.usn) &&
            typeof student.name === "string" &&
            namePattern.test(student.name.trim()) &&
            Number.isSafeInteger(Number(student.age)) &&
            Number(student.age) > 0 &&
            typeof student.department === "string" &&
            student.department.trim() !== "" &&
            typeof student.email === "string" &&
            emailPattern.test(student.email.trim())
        );

        students = validStudents.filter((student, index, array) =>
            array.findIndex(item => item.usn === student.usn) === index
        );
    }
} catch (error) {
    students = [];
}

localStorage.setItem("students", JSON.stringify(students));

// Save records
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Clear errors
function clearErrors() {
    usnError.textContent = "";
    nameError.textContent = "";
    ageError.textContent = "";
    departmentError.textContent = "";
    emailError.textContent = "";
}

// Automatically convert USN to uppercase
usnInput.addEventListener("input", function () {
    this.value = this.value.toUpperCase();
    usnError.textContent = "";
});

nameInput.addEventListener("input", () => {
    nameError.textContent = "";
});

ageInput.addEventListener("input", () => {
    ageError.textContent = "";
});

departmentInput.addEventListener("input", () => {
    departmentError.textContent = "";
});

emailInput.addEventListener("input", () => {
    emailError.textContent = "";
});

// Validate all student details
function validateStudent(usn, name, age, department, email) {

    clearErrors();

    let isValid = true;

    // USN validation
    if (!usnPattern.test(usn)) {
        usnError.textContent =
            "Invalid USN! Correct format: 1KS25CS001";
        isValid = false;
    } else if (students.some(student => student.usn === usn)) {
        usnError.textContent = "This USN already exists!";
        isValid = false;
    }

    // Name validation
    if (!namePattern.test(name)) {
        nameError.textContent =
            "Invalid name! Only letters and spaces are allowed.";
        isValid = false;
    }

    // Age validation
    const studentAge = Number(age);

    if (
        age.trim() === "" ||
        !Number.isSafeInteger(studentAge) ||
        studentAge <= 0
    ) {
        ageError.textContent =
            "Invalid age! Enter a positive whole number.";
        isValid = false;
    }

    // Department validation
    if (department.trim() === "") {
        departmentError.textContent =
            "Please enter department.";
        isValid = false;
    }

    // Email validation
    if (!emailPattern.test(email)) {
        emailError.textContent =
            "Invalid email! Enter a valid email address.";
        isValid = false;
    }

    return isValid;
}

// Display student records
function displayStudents(records = students) {

    studentTable.innerHTML = "";

    records.forEach(student => {

        const row = document.createElement("tr");

        [
            student.usn,
            student.name,
            student.age,
            student.department,
            student.email
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.usn);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        studentTable.appendChild(row);

    });
}

// Add student
studentForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const usn = usnInput.value.trim().toUpperCase();
    const name = nameInput.value.trim();
    const age = ageInput.value;
    const department = departmentInput.value.trim();
    const email = emailInput.value.trim();

    // Stop here if any input is invalid
    if (!validateStudent(usn, name, age, department, email)) {
        return;
    }

    // Only valid records reach this point
    const student = {
        usn: usn,
        name: name,
        age: Number(age),
        department: department,
        email: email
    };

    students.push(student);

    saveStudents();
    displayStudents();

    alert("Student added successfully!");

    studentForm.reset();
    clearErrors();
    searchInput.value = "";

});

// Delete student
function deleteStudent(usn) {

    if (confirm("Are you sure you want to delete this student?")) {

        students = students.filter(student =>
            student.usn !== usn
        );

        saveStudents();
        displayStudents();

    }
}

// Search by USN or Name
searchInput.addEventListener("input", function () {

    const searchValue = this.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        student.usn.toLowerCase().includes(searchValue) ||
        student.name.toLowerCase().includes(searchValue)
    );

    displayStudents(filteredStudents);

});

// Initial display
displayStudents();