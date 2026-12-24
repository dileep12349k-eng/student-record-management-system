
document.addEventListener("DOMContentLoaded", function () {

    // Get HTML elements
    const studentForm = document.getElementById("studentForm");

    const usnInput = document.getElementById("usn");
    const nameInput = document.getElementById("name");
    const ageInput = document.getElementById("age");
    const departmentInput = document.getElementById("department");
    const emailInput = document.getElementById("email");

    const studentTable = document.getElementById("studentTable");
    const searchInput = document.getElementById("search");

    // Error elements
    const usnError = document.getElementById("usnError");
    const nameError = document.getElementById("nameError");
    const ageError = document.getElementById("ageError");
    const departmentError = document.getElementById("departmentError");
    const emailError = document.getElementById("emailError");

    const totalStudentsElement = document.getElementById("totalStudents");

    // Check required HTML elements
    if (
        !studentForm ||
        !usnInput ||
        !nameInput ||
        !ageInput ||
        !departmentInput ||
        !emailInput ||
        !studentTable ||
        !searchInput
    ) {
        console.error("Required HTML elements are missing!");
        return;
    }

    // Validation patterns
    const usnPattern = /^1KS\d{2}[A-Z]{2}\d{3}$/;
    const namePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Load student records
    let students = [];

    try {
        const savedStudents = JSON.parse(
            localStorage.getItem("students") || "[]"
        );

        if (Array.isArray(savedStudents)) {
            students = savedStudents.filter(student =>
                student &&
                typeof student.usn === "string" &&
                usnPattern.test(student.usn) &&
                typeof student.name === "string" &&
                namePattern.test(student.name.trim()) &&
                Number.isSafeInteger(Number(student.age)) &&
                Number(student.age) >= 1 &&
                Number(student.age) <= 120 &&
                typeof student.department === "string" &&
                /^[A-Za-z ]+$/.test(student.department.trim()) &&
                typeof student.email === "string" &&
                emailPattern.test(student.email.trim())
            );

            // Remove duplicate USNs
            students = students.filter((student, index, array) =>
                array.findIndex(item =>
                    item.usn === student.usn
                ) === index
            );
        }

    } catch (error) {
        console.error("Error loading student records:", error);
        students = [];
    }

    // Save student records
    function saveStudents() {
        try {
            localStorage.setItem(
                "students",
                JSON.stringify(students)
            );
        } catch (error) {
            alert("Unable to save student records!");
            console.error(error);
        }
    }

    // Clear validation errors
    function clearErrors() {
        usnError.textContent = "";
        nameError.textContent = "";
        ageError.textContent = "";
        departmentError.textContent = "";
        emailError.textContent = "";
    }

    // Automatically uppercase USN
    usnInput.addEventListener("input", function () {
        this.value = this.value.toUpperCase();
        usnError.textContent = "";
    });

    // Clear errors while typing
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

    // Validate student details
    function validateStudent(usn, name, age, department, email) {

        clearErrors();

        let isValid = true;

        // USN validation
        if (!usnPattern.test(usn)) {
            usnError.textContent =
                "Invalid USN! Example: 1KS25CS001";
            isValid = false;

        } else if (students.some(student => student.usn === usn)) {
            usnError.textContent =
                "This USN already exists!";
            isValid = false;
        }

        // Name validation
        if (!namePattern.test(name)) {
            nameError.textContent =
                "Enter a valid name using letters only.";
            isValid = false;
        }

        // Age validation
        const studentAge = Number(age);

        if (
            age === "" ||
            !Number.isSafeInteger(studentAge) ||
            studentAge < 1 ||
            studentAge > 120
        ) {
            ageError.textContent =
                "Enter a valid age between 1 and 120.";
            isValid = false;
        }

        // Department validation
        if (
            department === "" ||
            !/^[A-Za-z ]+$/.test(department)
        ) {
            departmentError.textContent =
                "Enter a valid department.";
            isValid = false;
        }

        // Email validation
        if (!emailPattern.test(email)) {
            emailError.textContent =
                "Enter a valid email address.";
            isValid = false;
        }

        return isValid;
    }

    // Update dashboard
    function updateDashboard() {
        if (totalStudentsElement) {
            totalStudentsElement.textContent = students.length;
        }
    }

    // Display student records
    function displayStudents(records = students) {

        studentTable.innerHTML = "";

        if (records.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No student records found.";

            row.appendChild(cell);
            studentTable.appendChild(row);

            updateDashboard();
            return;
        }

        records.forEach(student => {

            const row = document.createElement("tr");

            // Display student details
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

            // Delete button
            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                deleteStudent(student.usn);
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            studentTable.appendChild(row);
        });

        updateDashboard();
    }

    // Add student record
    studentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const usn = usnInput.value.trim().toUpperCase();
        const name = nameInput.value.trim();
        const age = ageInput.value.trim();
        const department = departmentInput.value.trim();
        const email = emailInput.value.trim();

        // Validate student details
        if (!validateStudent(usn, name, age, department, email)) {
            return;
        }

        // Create student object
        const student = {
            usn: usn,
            name: name,
            age: Number(age),
            department: department,
            email: email
        };

        // Add student
        students.push(student);

        saveStudents();
        displayStudents();

        alert("Student added successfully!");

        // Reset form
        studentForm.reset();
        clearErrors();
        searchInput.value = "";
    });

    // Delete student record
    function deleteStudent(usn) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        students = students.filter(student =>
            student.usn !== usn
        );

        saveStudents();

        searchStudents();

        alert("Student deleted successfully!");
    }

    // Search student by USN or name
    function searchStudents() {

        const searchValue = searchInput.value
            .trim()
            .toLowerCase();

        const filteredStudents = students.filter(student =>
            student.usn.toLowerCase().includes(searchValue) ||
            student.name.toLowerCase().includes(searchValue)
        );

        displayStudents(filteredStudents);
    }

    searchInput.addEventListener("input", searchStudents);

    // Initial display
    displayStudents();

});
