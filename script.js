// Get HTML Elements
const studentForm = document.getElementById("studentForm");
const usnInput = document.getElementById("usn");
const nameInput = document.getElementById("name");
const ageInput = document.getElementById("age");
const departmentInput = document.getElementById("department");
const emailInput = document.getElementById("email");

const usnError = document.getElementById("usnError");
const nameError = document.getElementById("nameError");
const ageError = document.getElementById("ageError");
const departmentError = document.getElementById("departmentError");
const emailError = document.getElementById("emailError");

const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("search");
const noRecords = document.getElementById("noRecords");

// Load student records from Local Storage
let students = [];

try {
    const savedStudents = JSON.parse(
        localStorage.getItem("students")
    );

    students = Array.isArray(savedStudents) ? savedStudents : [];
} catch (error) {
    students = [];
}

// Validation Patterns
// Format: 1KS + 2 digit year + 2 letters branch + 3 digits
const usnPattern = /^1KS\d{2}[A-Z]{2}\d{3}$/;

const namePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Convert USN to uppercase automatically
usnInput.addEventListener("input", function () {
    this.value = this.value.toUpperCase();
    usnError.textContent = "";
});

// Save Records
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Clear Error Messages
function clearErrors() {
    usnError.textContent = "";
    nameError.textContent = "";
    ageError.textContent = "";
    departmentError.textContent = "";
    emailError.textContent = "";
}

// Display Student Records
function displayStudents(records = students) {

    studentTable.innerHTML = "";

    noRecords.style.display =
        records.length === 0 ? "block" : "none";

    records.forEach(function (student) {

        const row = document.createElement("tr");

        const values = [
            student.usn,
            student.name,
            student.age,
            student.department,
            student.email
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Delete Button
        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteStudent(student.usn);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        studentTable.appendChild(row);
    });
}

// Validate Student Details
function validateStudent(usn, name, age, department, email) {

    let isValid = true;

    clearErrors();

    // USN Validation
    if (!usnPattern.test(usn)) {

        usnError.textContent =
            "Invalid USN! Example: 1KS25CS001";

        isValid = false;
    }

    // Name Validation
    if (!namePattern.test(name)) {

        nameError.textContent =
            "Name must contain only letters and spaces!";

        isValid = false;
    }

    // Age Validation
    const studentAge = Number(age);

    if (
        age === "" ||
        !Number.isSafeInteger(studentAge) ||
        studentAge <= 0
    ) {

        ageError.textContent =
            "Age must be a positive whole number!";

        isValid = false;
    }

    // Department Validation
    if (department.length === 0) {

        departmentError.textContent =
            "Please enter the department!";

        isValid = false;
    }

    // Email Validation
    if (!emailPattern.test(email)) {

        emailError.textContent =
            "Please enter a valid email address!";

        isValid = false;
    }

    // Duplicate USN Validation
    if (students.some(student => student.usn === usn)) {

        usnError.textContent =
            "This USN already exists!";

        isValid = false;
    }

    return isValid;
}

// Add Student
studentForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Get Input Values
    const usn = usnInput.value.trim().toUpperCase();
    const name = nameInput.value.trim();
    const age = ageInput.value;
    const department = departmentInput.value.trim();
    const email = emailInput.value.trim();

    // Validate All Fields
    if (!validateStudent(usn, name, age, department, email)) {
        return;
    }

    // Create Student Object
    const student = {
        usn: usn,
        name: name,
        age: Number(age),
        department: department,
        email: email
    };

    // Add Student to Array
    students.push(student);

    // Save and Display
    saveStudents();
    displayStudents();

    // Success Message
    alert("Student added successfully!");

    // Reset Form
    studentForm.reset();
    clearErrors();

    searchInput.value = "";
});

// Delete Student
function deleteStudent(usn) {

    const confirmation = confirm(
        "Are you sure you want to delete this student?"
    );

    if (confirmation) {

        students = students.filter(function (student) {
            return student.usn !== usn;
        });

        saveStudents();

        // Refresh current search results
        searchInput.dispatchEvent(new Event("input"));
    }
}

// Search Student by USN or Name
searchInput.addEventListener("input", function () {

    const searchValue = this.value.trim().toLowerCase();

    const filteredStudents = students.filter(function (student) {

        return (
            student.usn.toLowerCase().includes(searchValue) ||
            student.name.toLowerCase().includes(searchValue)
        );
    });

    displayStudents(filteredStudents);
});

// Display Existing Records on Page Load
displayStudents();