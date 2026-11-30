package com.sqljudge.community.repository;

import com.sqljudge.community.entity.Vote;
import com.sqljudge.community.entity.VoteTarget;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VoteRepository extends JpaRepository<Vote, UUID> {

    Optional<Vote> findByTargetTypeAndTargetIdAndUserId(
            VoteTarget targetType, UUID targetId, UUID userId);

    List<Vote> findByTargetTypeAndTargetIdInAndUserId(
            VoteTarget targetType, Collection<UUID> targetIds, UUID userId);
}
