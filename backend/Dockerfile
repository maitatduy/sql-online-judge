FROM eclipse-temurin:17.0.21.1_2-jdk-noble AS build
WORKDIR /workspace
COPY . .
RUN --mount=type=cache,target=/root/.m2 \
    sh ./mvnw -B -ntp package -DskipTests -Dspotless.check.skip=true -Djacoco.skip=true \
    && mkdir /jars \
    && for module in */; do \
        module="${module%/}"; \
        for jar in "$module/target/$module-"*.jar; do \
            if [ -f "$jar" ]; then cp "$jar" "/jars/$module.jar"; fi; \
        done; \
    done

FROM eclipse-temurin:17.0.21.1_2-jre-noble
ARG SERVICE
RUN groupadd --system app \
    && useradd --system --gid app --no-create-home app \
    && mkdir -p /tmp/sqljudge \
    && chown app:app /tmp/sqljudge
WORKDIR /app
COPY --from=build /jars/${SERVICE}.jar app.jar
USER app
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
