
package kz.university.uniperformance.controller;

import kz.university.uniperformance.entity.Teacher;
import kz.university.uniperformance.repository.TeacherRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teachers")

public class TeacherController {

    private final TeacherRepository teacherRepository;

    public TeacherController(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
    }

    @GetMapping
    public List<Teacher> getAllTeachers() {
        return teacherRepository.findAll();
    }

    @GetMapping("/{id}")
    public Teacher getTeacherById(@PathVariable Long id) {
        return teacherRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Оқытушы табылмады"));
    }
    @PostMapping
    public Teacher add(@RequestBody Teacher item) {
        item.setId(null);
        if (item.getName() == null || item.getName().isBlank()) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Name required");
        return teacherRepository.save(item);
    }
}
