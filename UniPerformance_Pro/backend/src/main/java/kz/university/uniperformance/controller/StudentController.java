
package kz.university.uniperformance.controller;

import kz.university.uniperformance.entity.Student;
import kz.university.uniperformance.repository.StudentRepository;
import org.jspecify.annotations.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")

public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @RequestBody @NonNull Student newStudent) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Студент табылмады"));

        student.setName(newStudent.getName());
        student.setEmail(newStudent.getEmail());
        student.setGroupName(newStudent.getGroupName());
        student.setStatus(newStudent.getStatus());

        return studentRepository.save(student);
    }
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Студент табылмады"));
    }

    @PostMapping
    public Student addStudent(@RequestBody Student student) {
        return studentRepository.save(student);
    }

    @DeleteMapping("/{id}")
    public void deleteStudent(@PathVariable Long id) {
        studentRepository.deleteById(id);
    }

}
