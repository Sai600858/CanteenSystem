import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class TestHash {
    public static void main(String[] args) {
        try {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
            String rawPassword = "admin123";
            String hash = encoder.encode(rawPassword);
            System.out.println(hash);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
