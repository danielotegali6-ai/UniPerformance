package kz.university.uniperformance.service;

import kz.university.uniperformance.entity.Grade;
import kz.university.uniperformance.entity.Student;
import kz.university.uniperformance.repository.GradeRepository;
import kz.university.uniperformance.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

@Service
public class GradeService {

    private final GradeRepository gradeRepository;
    private final StudentRepository studentRepository;

    public GradeService(
            GradeRepository gradeRepository,
            StudentRepository studentRepository) {
        this.gradeRepository = gradeRepository;
        this.studentRepository = studentRepository;
    }

    private double getGradePoint(int score) {
        if (score >= 95) return 4.0;
        if (score >= 90) return 3.67;
        if (score >= 85) return 3.33;
        if (score >= 80) return 3.0;
        if (score >= 75) return 2.67;
        if (score >= 70) return 2.33;
        if (score >= 65) return 2.0;
        if (score >= 60) return 1.67;
        if (score >= 55) return 1.33;
        if (score >= 50) return 1.0;
        return 0.0;
    }

    private String getLetter(int score) {
        if (score >= 95) return "A";
        if (score >= 90) return "A-";
        if (score >= 85) return "B+";
        if (score >= 80) return "B";
        if (score >= 75) return "B-";
        if (score >= 70) return "C+";
        if (score >= 65) return "C";
        if (score >= 60) return "C-";
        if (score >= 55) return "D+";
        if (score >= 50) return "D";
        return "F";
    }

    @Transactional
    public synchronized Grade addGrade(Grade grade) {
        if (grade.getId() != null) throw new ResponseStatusException(HttpStatus.CONFLICT, "Сақталған баға өзгертілмейді");
        if (grade.getScore() == null ||
                grade.getScore() < 0 || grade.getScore() > 100) {
            throw new RuntimeException("Баға 0 мен 100 аралығында болуы керек");
        }

        if (!studentRepository.existsById(grade.getStudentId())) {
            throw new RuntimeException("Студент табылмады");
        }

        validateLesson(grade);
        if (gradeRepository.findByStudentId(grade.getStudentId()).stream().anyMatch(g -> java.util.Objects.equals(g.getCourseId(), grade.getCourseId()) && java.util.Objects.equals(g.getSemester(), grade.getSemester()) && java.util.Objects.equals(g.getWeekNumber(), grade.getWeekNumber()) && java.util.Objects.equals(g.getLessonNumber(), grade.getLessonNumber()))) throw new ResponseStatusException(HttpStatus.CONFLICT, "Бұл сабаққа баға бұрын енгізілген");
        grade.setLetter(getLetter(grade.getScore()));

        if (grade.getGradeDate() == null) {
            grade.setGradeDate(LocalDate.now());
        }

        Grade saved = gradeRepository.save(grade);
        updateGpa(grade.getStudentId());

        return saved;
    }

    @Transactional
    public Grade updateGrade(Long id, Grade newGrade) {
        Grade oldGrade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Баға табылмады"));

        if (oldGrade.getScore() != null) throw new ResponseStatusException(HttpStatus.CONFLICT, "Сақталған баға өзгертілмейді");
        newGrade.setStudentId(oldGrade.getStudentId());
        newGrade.setCourseId(oldGrade.getCourseId());
        newGrade.setSemester(oldGrade.getSemester());
        newGrade.setWeekNumber(oldGrade.getWeekNumber());
        newGrade.setLessonNumber(oldGrade.getLessonNumber());
        Long oldStudentId = oldGrade.getStudentId();

        validateLesson(newGrade);
        if (newGrade.getScore() == null || newGrade.getScore() < 0 || newGrade.getScore() > 100) throw new IllegalArgumentException("Баға 0–100 аралығында болуы тиіс");
        oldGrade.setSemester(newGrade.getSemester());
        oldGrade.setWeekNumber(newGrade.getWeekNumber());
        oldGrade.setLessonNumber(newGrade.getLessonNumber());
        if (newGrade.getGradeDate() != null) oldGrade.setGradeDate(newGrade.getGradeDate());
        oldGrade.setStudentId(newGrade.getStudentId());
        oldGrade.setCourseId(newGrade.getCourseId());
        oldGrade.setScore(newGrade.getScore());
        oldGrade.setLetter(getLetter(newGrade.getScore()));

        Grade saved = gradeRepository.save(oldGrade);

        updateGpa(oldStudentId);

        if (!oldStudentId.equals(saved.getStudentId())) {
            updateGpa(saved.getStudentId());
        }

        return saved;
    }

    @Transactional
    public void deleteGrade(Long id) {
        Grade grade = gradeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Баға табылмады"));

        if (grade.getScore() != null) throw new ResponseStatusException(HttpStatus.CONFLICT, "Сақталған баға өшірілмейді");
        Long studentId = grade.getStudentId();

        gradeRepository.delete(grade);
        updateGpa(studentId);
    }

    private void validateLesson(Grade grade) {
        if (grade.getSemester()==null || grade.getSemester()<1 || grade.getSemester()>2) throw new IllegalArgumentException("Semester 1 or 2");
        if (grade.getWeekNumber() == null || grade.getWeekNumber() < 1 || grade.getWeekNumber() > 15)
            throw new IllegalArgumentException("Апта 1–15 аралығында болуы тиіс");
        if (grade.getLessonNumber() == null || grade.getLessonNumber() < 1)
            throw new IllegalArgumentException("Сабақ нөмірі 1 немесе одан жоғары болуы тиіс");
    }

    public Map<String, Object> ratings(Long studentId, Long courseId, Integer semester) {
        List<Grade> all = gradeRepository.findByStudentId(studentId).stream()
                .filter(g -> courseId.equals(g.getCourseId()) && semester.equals(g.getSemester())).toList();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("studentId", studentId);
        result.put("courseId", courseId);
        double sum = 0;
        int completed = 0;
        for (int r = 1; r <= 5; r++) {
            final int first = (r - 1) * 3 + 1, last = r * 3;
            var values = all.stream().filter(g -> g.getWeekNumber() != null
                    && g.getWeekNumber() >= first && g.getWeekNumber() <= last
                    && g.getScore() != null).toList();
            Double avg = values.isEmpty() ? null : Math.round(values.stream()
                    .mapToInt(Grade::getScore).average().orElse(0) * 100.0) / 100.0;
            result.put("R" + r, avg);
            if (avg != null) { sum += avg; completed++; }
        }
        result.put("semesterAverage", completed == 5 ? Math.round(sum / 5 * 100.0) / 100.0 : null);
        result.put("admission", "Ереже бапталмаған");
        return result;
    }

    public void updateGpa(Long studentId) {
        List<Grade> grades = gradeRepository.findByStudentId(studentId);

        double gpa = grades.stream()
                .filter(g -> g.getScore() != null)
                .mapToDouble(g -> getGradePoint(g.getScore()))
                .average()
                .orElse(0.0);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Студент табылмады"));

        student.setGpa(Math.round(gpa * 100.0) / 100.0);
        studentRepository.save(student);
    }
}
