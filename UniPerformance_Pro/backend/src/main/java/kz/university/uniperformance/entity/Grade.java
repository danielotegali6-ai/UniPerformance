package kz.university.uniperformance.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "grades")
public class Grade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id")
    private Long studentId;

    @Column(name = "course_id")
    private Long courseId;

    private Integer score;
    private String letter;

    @Column(name = "grade_date")
    private LocalDate gradeDate;

    @Column(name = "week_number")
    private Integer weekNumber;

    @Column(name = "lesson_number")
    private Integer lessonNumber;

    @Column(name="semester") private Integer semester = 1;
    public Integer getSemester(){return semester;}
    public void setSemester(Integer semester){this.semester=semester;}
    public Grade() {}

    public Integer getWeekNumber() { return weekNumber; }
    public void setWeekNumber(Integer weekNumber) { this.weekNumber = weekNumber; }
    public Integer getLessonNumber() { return lessonNumber; }
    public void setLessonNumber(Integer lessonNumber) { this.lessonNumber = lessonNumber; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public String getLetter() { return letter; }
    public void setLetter(String letter) { this.letter = letter; }

    public LocalDate getGradeDate() { return gradeDate; }
    public void setGradeDate(LocalDate gradeDate) { this.gradeDate = gradeDate; }
}