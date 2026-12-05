/*
  Warnings:

  - You are about to drop the column `rubricId` on the `RubricPerformanceLevel` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[courseId,levelName]` on the table `RubricPerformanceLevel` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `courseId` to the `RubricPerformanceLevel` table without a default value. This is not possible if the table is not empty.
*/

-- 1. Add courseId temporarily as nullable.
ALTER TABLE "RubricPerformanceLevel"
ADD COLUMN "courseId" INTEGER;

-- 2. Get the courseId through:
-- Rubric -> RubricCategory -> Assignment -> Course
UPDATE "RubricPerformanceLevel" AS p
SET "courseId" = a."courseId"
FROM "Rubric" AS r
JOIN "RubricCategory" AS rc
  ON rc."categoryId" = r."categoryId"
JOIN "Assignment" AS a
  ON a."assignmentId" = rc."assignmentId"
WHERE p."rubricId" = r."rubricId";

-- 3. Create a mapping for duplicate performance levels.
-- The lowest performanceLevelId is retained.
CREATE TEMP TABLE "_PerformanceLevelMap" AS
SELECT
  p."performanceLevelId" AS "oldId",
  MIN(p2."performanceLevelId") AS "canonicalId"
FROM "RubricPerformanceLevel" p
JOIN "RubricPerformanceLevel" p2
  ON p."courseId" = p2."courseId"
  AND p."levelName" = p2."levelName"
GROUP BY p."performanceLevelId";

-- 4. Update existing RubricScore references.
UPDATE "RubricScore" rs
SET "performanceLevelId" = m."canonicalId"
FROM "_PerformanceLevelMap" m
WHERE rs."performanceLevelId" = m."oldId";

-- 5. Remove duplicate performance levels.
DELETE FROM "RubricPerformanceLevel" p
USING "_PerformanceLevelMap" m
WHERE p."performanceLevelId" = m."oldId"
AND m."oldId" <> m."canonicalId";

-- 6. Make courseId required.
ALTER TABLE "RubricPerformanceLevel"
ALTER COLUMN "courseId" SET NOT NULL;

-- 7. Remove the old relationship to Rubric.
ALTER TABLE "RubricPerformanceLevel"
DROP CONSTRAINT "RubricPerformanceLevel_rubricId_fkey";

-- 8. Remove the old unique constraint.
DROP INDEX "RubricPerformanceLevel_rubricId_levelName_key";

-- 9. Remove rubricId.
ALTER TABLE "RubricPerformanceLevel"
DROP COLUMN "rubricId";

-- 10. Create the new Course relationship.
ALTER TABLE "RubricPerformanceLevel"
ADD CONSTRAINT "RubricPerformanceLevel_courseId_fkey"
FOREIGN KEY ("courseId")
REFERENCES "Course"("courseId")
ON DELETE RESTRICT
ON UPDATE CASCADE;

-- 11. Make level names unique within each course.
CREATE UNIQUE INDEX "RubricPerformanceLevel_courseId_levelName_key"
ON "RubricPerformanceLevel"("courseId", "levelName");
