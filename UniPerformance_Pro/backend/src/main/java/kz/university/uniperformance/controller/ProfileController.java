package kz.university.uniperformance.controller;
import java.security.Principal;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
@RestController @RequestMapping("/api/profile")
public class ProfileController {
 private final JdbcTemplate db;
 public ProfileController(JdbcTemplate db){this.db=db;}
 @GetMapping public Map<String,Object> get(Principal p){var rows=db.queryForList("SELECT display_name AS name,email,photo FROM user_profiles WHERE username=?",p.getName()); return rows.isEmpty()?Map.of("name",p.getName(),"email","","photo",""):rows.get(0);}
 public record Profile(String name,String email,String photo){}
 @PutMapping public Map<String,Object> save(Principal p,@RequestBody Profile v){
 if(v.name()==null||v.name().isBlank()||v.name().length()>120||v.email()==null||v.email().length()>254||v.photo()==null||v.photo().length()>1500000||(!v.photo().isEmpty()&&!v.photo().matches("data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+"))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid profile");
 db.update("INSERT INTO user_profiles(username,display_name,email,photo) VALUES (?,?,?,?) ON CONFLICT(username) DO UPDATE SET display_name=EXCLUDED.display_name,email=EXCLUDED.email,photo=EXCLUDED.photo",p.getName(),v.name().trim(),v.email(),v.photo());return get(p);
 }
}
