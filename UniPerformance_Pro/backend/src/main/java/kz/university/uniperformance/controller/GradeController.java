package kz.university.uniperformance.controller;

import kz.university.uniperformance.entity.Grade;
import kz.university.uniperformance.repository.GradeRepository;
import kz.university.uniperformance.service.GradeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grades")

public class GradeController {

    private final GradeRepository gradeRepository;
    private final GradeService gradeService;

    public GradeController(
            GradeRepository gradeRepository,
            GradeService gradeService) {
        this.gradeRepository = gradeRepository;
        this.gradeService = gradeService;
    }

    @GetMapping
    public List<Grade> getAll(@RequestParam(defaultValue="1") Integer semester) {
        return gradeRepository.findAll().stream().filter(g -> semester.equals(g.getSemester())).toList();
    }

    @GetMapping("/student/{studentId}")
    public List<Grade> getByStudent(@PathVariable Long studentId) {
        return gradeRepository.findByStudentId(studentId);
    }

    @GetMapping("/ratings/{studentId}/{courseId}")
    public Map<String, Object> ratings(@PathVariable Long studentId, @PathVariable Long courseId, @RequestParam(defaultValue="1") Integer semester) {
        return gradeService.ratings(studentId, courseId, semester);
    }

    @PostMapping
    public Grade add(@RequestBody Grade grade) {
        return gradeService.addGrade(grade);
    }

    @PutMapping("/{id}")
    public Grade update(
            @PathVariable Long id,
            @RequestBody Grade grade) {
        return gradeService.updateGrade(id, grade);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        gradeService.deleteGrade(id);
    }
}