let students = [];

const form = document.getElementById("studentForm");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    let usn = document.getElementById("usn").value;
    let name = document.getElementById("name").value;
    let age = document.getElementById("age").value;
    let department = document.getElementById("department").value;
    let email = document.getElementById("email").value;

    students.push({
        usn,
        name,
        age,
        department,
        email
    });

    displayStudents();
    form.reset();
});

function displayStudents() {
    let table = document.getElementById("studentList");
    table.innerHTML = "";

    students.forEach((student, index) => {
        table.innerHTML += `
            <tr>
                <td>${student.usn}</td>
                <td>${student.name}</td>
                <td>${student.age}</td>
                <td>${student.department}</td>
                <td>${student.email}</td>
                <td>
                    <button onclick="deleteStudent(${index})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

function deleteStudent(index) {
    students.splice(index, 1);
    displayStudents();
}

document.getElementById("search").addEventListener("input", function () {
    let value = this.value.toLowerCase();

    let rows = document.querySelectorAll("#studentList tr");

    rows.forEach(row => {
        row.style.display = row.innerText.toLowerCase().includes(value)
            ? ""
            : "none";
    });
});