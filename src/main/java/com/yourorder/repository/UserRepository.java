package com.yourorder.repository;

import com.yourorder.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
// Add to existing UserRepository
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.yourorder.model.User;



@Repository
public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Page<User> findByRole(User.Role role, Pageable pageable);
    Page<User> findAll(Pageable pageable);
    long countByRole(User.Role role);
}