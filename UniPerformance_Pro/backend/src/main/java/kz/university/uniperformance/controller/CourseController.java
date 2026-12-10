
package kz.university.uniperformance.controller;

import kz.university.uniperformance.entity.Course;
import kz.university.uniperformance.repository.CourseRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")

public class CourseController {

    private final CourseRepository courseRepository;

    public CourseController(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @GetMapping
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    @GetMapping("/{id}")
    public Course getCourseById(@PathVariable Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Пән табылмады"));
    }
    @PostMapping
    public Course add(@RequestBody Course item) {
        item.setId(null);
        if (item.getName() == null || item.getName().isBlank()) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Name required");
        return courseRepository.save(item);
    }
}
