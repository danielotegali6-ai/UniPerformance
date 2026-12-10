package kz.university.uniperformance;
import javax.sql.DataSource;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.provisioning.JdbcUserDetailsManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.userdetails.User;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
@Configuration
public class SecurityConfig {
 @Bean BCryptPasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 @Bean JdbcUserDetailsManager users(DataSource ds){return new JdbcUserDetailsManager(ds);}
 @Bean CommandLineRunner setup(JdbcUserDetailsManager users, org.springframework.jdbc.core.JdbcTemplate db, BCryptPasswordEncoder encoder, @Value("${ADMIN_PASSWORD:}") String password){return args -> {
  if(db.queryForObject("SELECT count(*) FROM authorities WHERE authority = ?", Long.class, "ROLE_ADMIN") == 0 && !users.userExists("admin")) {
   if(password.length()<12) throw new IllegalStateException("Set ADMIN_PASSWORD (at least 12 characters)");
   users.createUser(User.withUsername("admin").password(encoder.encode(password)).roles("ADMIN").build());
  }
 };}
 @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
  http.authorizeHttpRequests(a -> a.requestMatchers("/login.html","/assets/**","/api/csrf","/error").permitAll().anyRequest().authenticated())
   .formLogin(f -> f.loginPage("/login.html").loginProcessingUrl("/login").defaultSuccessUrl("/index.html",true).failureUrl("/login.html?error").permitAll())
   .logout(l -> l.logoutSuccessUrl("/login.html"));
  return http.build();
 }
}
