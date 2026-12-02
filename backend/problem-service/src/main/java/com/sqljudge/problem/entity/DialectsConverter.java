package com.sqljudge.problem.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.Set;
import java.util.stream.Collectors;

@Converter
public class DialectsConverter implements AttributeConverter<Set<Dialect>, String> {

    private static final String SEPARATOR = ",";

    @Override
    public String convertToDatabaseColumn(Set<Dialect> dialects) {
        if (dialects == null || dialects.isEmpty()) {
            return null;
        }
        return EnumSet.copyOf(dialects).stream()
                .map(Dialect::name)
                .collect(Collectors.joining(SEPARATOR));
    }

    @Override
    public Set<Dialect> convertToEntityAttribute(String column) {
        if (column == null || column.isBlank()) {
            return EnumSet.noneOf(Dialect.class);
        }
        return Arrays.stream(column.split(SEPARATOR))
                .map(Dialect::valueOf)
                .collect(Collectors.toCollection(() -> EnumSet.noneOf(Dialect.class)));
    }
}
