package kz.university.uniperformance.controller;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import kz.university.uniperformance.repository.StudentRepository;
import kz.university.uniperformance.repository.CourseRepository;
@RestController
@RequestMapping("/api/exams")
public class ExamController {
 private final JdbcTemplate db;
 private final StudentRepository students;
 private final CourseRepository courses;
 public ExamController(JdbcTemplate db, StudentRepository students, CourseRepository courses) {this.db=db;this.students=students;this.courses=courses;}
 @GetMapping public List<Map<String,Object>> all(@RequestParam(defaultValue="1") int semester){return db.queryForList("SELECT student_id AS \"studentId\", course_id AS \"courseId\", score FROM exam_grades WHERE semester=?",semester);}
 @PutMapping("/{sid}/{cid}") public Map<String,Integer> save(@PathVariable Long sid,@PathVariable Long cid,@RequestBody ExamInput input, @RequestParam(defaultValue="1") int semester){
 if(semester<1||semester>2) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
 Integer score=input.score();
 if(score==null||score<0||score>100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Score must be 0-100");
 if(!students.existsById(sid)||!courses.existsById(cid)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
 int inserted = db.update("INSERT INTO exam_grades(student_id,course_id,score,semester) VALUES (?,?,?,?) ON CONFLICT(student_id,course_id,semester) DO NOTHING",sid,cid,score,semester);
 if(inserted==0) throw new ResponseStatusException(HttpStatus.CONFLICT,"Сақталған емтихан бағасы өзгертілмейді");
 return Map.of("score",score);
 }
 public record ExamInput(Integer score) {}
}
