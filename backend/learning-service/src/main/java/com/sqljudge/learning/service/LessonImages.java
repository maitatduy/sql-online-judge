package com.sqljudge.learning.service;

import com.sqljudge.common.exception.InvalidFieldException;
import com.sqljudge.learning.client.LessonImage;
import com.sqljudge.learning.client.LessonImageFormat;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Optional;
import org.springframework.web.multipart.MultipartFile;

final class LessonImages {

    static final long MAX_BYTES = 5L * 1024 * 1024;

    private static final String FIELD = "file";
    private static final byte[] PNG_SIGNATURE = {
        (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'
    };
    private static final byte[] JPEG_SIGNATURE = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] GIF87 = ascii("GIF87a");
    private static final byte[] GIF89 = ascii("GIF89a");
    private static final byte[] RIFF = ascii("RIFF");
    private static final byte[] WEBP = ascii("WEBP");
    private static final int WEBP_MARKER_OFFSET = 8;

    private LessonImages() {}

    static LessonImage read(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidFieldException(FIELD, "Chưa chọn ảnh");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new InvalidFieldException(FIELD, "Ảnh tối đa 5 MB");
        }
        byte[] bytes = bytesOf(file);
        LessonImageFormat format =
                formatOf(bytes)
                        .orElseThrow(
                                () ->
                                        new InvalidFieldException(
                                                FIELD, "Ảnh phải là PNG, JPG, WEBP hoặc GIF"));
        return new LessonImage(bytes, format);
    }

    private static Optional<LessonImageFormat> formatOf(byte[] bytes) {
        if (startsWith(bytes, 0, PNG_SIGNATURE)) {
            return Optional.of(LessonImageFormat.PNG);
        }
        if (startsWith(bytes, 0, JPEG_SIGNATURE)) {
            return Optional.of(LessonImageFormat.JPEG);
        }
        if (startsWith(bytes, 0, GIF87) || startsWith(bytes, 0, GIF89)) {
            return Optional.of(LessonImageFormat.GIF);
        }
        if (startsWith(bytes, 0, RIFF) && startsWith(bytes, WEBP_MARKER_OFFSET, WEBP)) {
            return Optional.of(LessonImageFormat.WEBP);
        }
        return Optional.empty();
    }

    private static boolean startsWith(byte[] bytes, int offset, byte[] prefix) {
        return bytes.length >= offset + prefix.length
                && Arrays.equals(bytes, offset, offset + prefix.length, prefix, 0, prefix.length);
    }

    private static byte[] ascii(String text) {
        return text.getBytes(StandardCharsets.US_ASCII);
    }

    private static byte[] bytesOf(MultipartFile file) {
        try {
            return file.getBytes();
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }
}
