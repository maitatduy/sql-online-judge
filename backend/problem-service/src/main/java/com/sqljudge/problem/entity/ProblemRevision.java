package com.sqljudge.problem.entity;

import com.sqljudge.common.persistence.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "problem_revisions",
        indexes =
                @Index(
                        name = "uk_problem_revisions_problem_id_number",
                        columnList = "problem_id, number",
                        unique = true))
@Getter
@Setter
@NoArgsConstructor
public class ProblemRevision extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    @Column(name = "number", nullable = false)
    private int number;

    @Column(name = "frozen_at")
    private Instant frozenAt;

    @Column(name = "checksum", columnDefinition = "CHAR(64)")
    private String checksum;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dataset_version_id")
    private DatasetVersion datasetVersion;

    @Enumerated(EnumType.STRING)
    @Column(name = "reference_dialect", length = 16)
    private Dialect referenceDialect;

    @Convert(converter = DialectsConverter.class)
    @Column(name = "supported_dialects", length = 64)
    private Set<Dialect> supportedDialects = EnumSet.noneOf(Dialect.class);

    @Column(name = "requires_order", nullable = false)
    private boolean requiresOrder;

    @Column(name = "compare_column_names", nullable = false)
    private boolean compareColumnNames;

    @Column(name = "float_tolerance", nullable = false)
    private double floatTolerance = 1e-6;

    @OneToMany(mappedBy = "revision", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReferenceSolution> referenceSolutions = new ArrayList<>();

    @OneToMany(mappedBy = "revision", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position")
    private List<Testcase> testcases = new ArrayList<>();

    ProblemRevision(Problem problem, int number) {
        this.problem = problem;
        this.number = number;
    }

    void copyAnswerFrom(ProblemRevision source) {
        datasetVersion = source.getDatasetVersion();
        referenceDialect = source.getReferenceDialect();
        requiresOrder = source.isRequiresOrder();
        compareColumnNames = source.isCompareColumnNames();
        floatTolerance = source.getFloatTolerance();
        source.getReferenceSolutions()
                .forEach(
                        solution ->
                                addReferenceSolution(
                                        new ReferenceSolution(
                                                solution.getDialect(), solution.getCode())));
        source.getTestcases().forEach(testcase -> addTestcase(testcase.getDatasetVariant()));
    }

    public Dialect referenceDialectOrFirst() {
        Set<Dialect> written = writtenDialects();
        if (referenceDialect != null && written.contains(referenceDialect)) {
            return referenceDialect;
        }
        return written.stream().findFirst().orElse(null);
    }

    public Set<Dialect> writtenDialects() {
        return referenceSolutions.stream()
                .map(ReferenceSolution::getDialect)
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(Dialect.class)));
    }

    public boolean hasExpectedResults() {
        return testcases.stream().allMatch(testcase -> testcase.getExpectedResult() != null);
    }

    public void freeze(String checksum, Instant now) {
        this.checksum = checksum;
        this.frozenAt = now;
    }

    public void addReferenceSolution(ReferenceSolution solution) {
        solution.setRevision(this);
        referenceSolutions.add(solution);
    }

    public Testcase addTestcase(DatasetVariant variant) {
        Testcase testcase = new Testcase(this, testcases.size(), variant);
        testcases.add(testcase);
        return testcase;
    }

    public void replaceReferenceSolutions(Map<Dialect, String> codeByDialect) {
        referenceSolutions.removeIf(solution -> !codeByDialect.containsKey(solution.getDialect()));
        codeByDialect.forEach(
                (dialect, code) ->
                        referenceSolutions.stream()
                                .filter(solution -> solution.getDialect() == dialect)
                                .findFirst()
                                .ifPresentOrElse(
                                        solution -> solution.setCode(code),
                                        () ->
                                                addReferenceSolution(
                                                        new ReferenceSolution(dialect, code))));
    }

    public void replaceTestcases(List<DatasetVariant> variants) {
        testcases.clear();
        variants.forEach(this::addTestcase);
    }

    public void useDatasetVersion(DatasetVersion version) {
        if (datasetVersion != null && datasetVersion.getId().equals(version.getId())) {
            return;
        }
        datasetVersion = version;
        testcases.clear();
    }
}
