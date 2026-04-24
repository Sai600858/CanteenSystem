import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
BCryptPasswordEncoder e = new BCryptPasswordEncoder();
System.out.println(e.matches("admin123", "$2a$10$fV363Kx5GZ83E.LOf8x2m.rTfJ125O0B205qgHXZWlEDX6mXIf96m"));
/exit
