package kz.university.uniperformance.controller;
import java.security.Principal;
import java.util.Map;
import java.nio.charset.StandardCharsets;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
@RestController
@RequestMapping("/api/account")
public class AccountController {
 private final JdbcTemplate db;
 private final BCryptPasswordEncoder encoder;
 public AccountController(JdbcTemplate db, BCryptPasswordEncoder encoder){this.db=db;this.encoder=encoder;}
 @GetMapping public Map<String,String> get(Principal p){return Map.of("username",p.getName());}
 public record Change(String username,String currentPassword,String newPassword,String confirmPassword){}
 @PutMapping @Transactional
 public Map<String,String> change(Principal p,@RequestBody Change v,HttpServletRequest request){
  String old=p.getName(), name=v.username();
  if(name==null || !name.matches("[A-Za-z0-9_.-]{3,50}") || v.currentPassword()==null || v.currentPassword().getBytes(StandardCharsets.UTF_8).length>72 || v.newPassword()==null || !v.newPassword().equals(v.confirmPassword())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
  String password=v.newPassword();
  if(!password.isEmpty() && (password.length()<12 || password.getBytes(StandardCharsets.UTF_8).length>72)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
  var rows=db.queryForList("SELECT password,enabled FROM users WHERE username=? FOR UPDATE",old);
  if(rows.isEmpty() || !Boolean.TRUE.equals(rows.get(0).get("enabled")) || !encoder.matches(v.currentPassword(),(String)rows.get(0).get("password"))) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
  String hash=password.isEmpty()?(String)rows.get(0).get("password"):encoder.encode(password);
  if(!old.equals(name)){
   if(db.update("INSERT INTO users(username,password,enabled) VALUES (?,?,true) ON CONFLICT(username) DO NOTHING",name,hash)==0) throw new ResponseStatusException(HttpStatus.CONFLICT);
   db.update("UPDATE authorities SET username=? WHERE username=?",name,old);
   db.update("UPDATE user_profiles SET username=? WHERE username=?",name,old);
   db.update("DELETE FROM users WHERE username=?",old);
  }else{db.update("UPDATE users SET password=? WHERE username=?",hash,old);}
  var session=request.getSession(false);if(session!=null)session.invalidate();SecurityContextHolder.clearContext();
  return Map.of("username",name);
 }
}
