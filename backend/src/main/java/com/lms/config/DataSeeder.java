package com.lms.config;

import com.lms.entity.AppUser;
import com.lms.entity.Client;
import com.lms.entity.Role;
import com.lms.repository.AppUserRepository;
import com.lms.repository.ClientRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates demo accounts on first start (disable with SEED_DEMO_DATA=false). */
@Component
public class DataSeeder implements CommandLineRunner {

    private final AppUserRepository users;
    private final ClientRepository clients;
    private final PasswordEncoder encoder;
    private final boolean enabled;

    public DataSeeder(AppUserRepository users, ClientRepository clients, PasswordEncoder encoder,
                      @Value("${app.seed-demo-data}") boolean enabled) {
        this.users = users;
        this.clients = clients;
        this.encoder = encoder;
        this.enabled = enabled;
    }

    @Override
    public void run(String... args) {
        if (!enabled || users.count() > 0) return;

        users.save(new AppUser("admin", encoder.encode("admin123"), "System Administrator", Role.ADMIN));
        users.save(new AppUser("officer", encoder.encode("officer123"), "Loan Officer", Role.LOAN_OFFICER));
        users.save(new AppUser("md", encoder.encode("md123456"), "Managing Director", Role.MANAGING_DIRECTOR));

        AppUser miguelUser = users.save(new AppUser("miguel", encoder.encode("miguel123"), "Miguel", Role.CLIENT));
        Client miguel = new Client();
        miguel.setFullName("Miguel");
        miguel.setNationalId("DEMO0001");
        miguel.setPhone("+250780000000");
        miguel.setEmail("miguel@example.com");
        miguel.setAddress("Kigali");
        miguel.setUser(miguelUser);
        clients.save(miguel);
    }
}
