from datetime import datetime

from sqlalchemy.orm import Session

from app.models.job import Job
from app.models.knowledge_chunk import KnowledgeChunk
from app.services.job_service import JobService
from app.workers.business_analyst_worker import BusinessAnalystWorker


class RequirementWorkflow:

    @staticmethod
    def run(
        db: Session,
        project_id: int,
        knowledge_source_id: int,
    ) -> Job:

        print("\n" + "=" * 100)
        print("🚀 REQUIREMENT WORKFLOW STARTED")
        print("=" * 100)

        started = datetime.utcnow()

        job = JobService.create(
            db=db,
            project_id=project_id,
            job_type="requirement_analysis",
        )

        JobService.update(
            db=db,
            job=job,
            status="running",
            progress=5,
            current_stage="Loading Knowledge Chunks",
        )

        chunks = (
            db.query(KnowledgeChunk)
            .filter(
                KnowledgeChunk.knowledge_source_id
                == knowledge_source_id
            )
            .order_by(KnowledgeChunk.chunk_index)
            .all()
        )

        total_chunks = len(chunks)

        print(f"📚 Loaded {total_chunks} knowledge chunks.")

        if total_chunks == 0:

            JobService.update(
                db=db,
                job=job,
                status="failed",
                progress=100,
                current_stage="No Knowledge Chunks Found",
                error_message="Knowledge source contains no chunks.",
            )

            print("❌ No chunks found.")

            return job

        total_requirements = 0

        summaries = []

        failed_chunks = 0

        # -----------------------------------------------------
        # Process every chunk
        # -----------------------------------------------------

        for index, chunk in enumerate(chunks, start=1):

            progress = 10 + int(
                (index / total_chunks) * 80
            )

            JobService.update(
                db=db,
                job=job,
                progress=progress,
                current_stage=(
                    f"Analyzing Chunk "
                    f"{index}/{total_chunks}"
                ),
            )

            print(
                f"\n📄 Chunk "
                f"{index}/{total_chunks}"
            )

            try:

                result = BusinessAnalystWorker.process_chunk(
                    db=db,
                    chunk=chunk,
                )

                total_requirements += result.get(
                    "created",
                    0,
                )

                if result.get("project_summary"):
                    summaries.append(
                        result["project_summary"]
                    )

            except Exception as e:

                failed_chunks += 1

                print(
                    f"❌ Chunk {chunk.id} failed:"
                )

                print(e)

        # -----------------------------------------------------
        # Finish
        # -----------------------------------------------------

        duration = (
            datetime.utcnow() - started
        ).total_seconds()

        final_summary = "\n\n".join(summaries)

        result = (
            f"Requirements Created : {total_requirements}\n"
            f"Chunks Processed      : {total_chunks}\n"
            f"Chunks Failed         : {failed_chunks}\n"
            f"Execution Time        : {duration:.2f} sec\n\n"
            f"{final_summary}"
        )

        JobService.update(
            db=db,
            job=job,
            status="completed",
            progress=100,
            current_stage="Requirement Analysis Completed",
            result=result,
        )

        print("\n" + "=" * 100)
        print("✅ REQUIREMENT WORKFLOW COMPLETED")
        print("=" * 100)
        print(f"Chunks           : {total_chunks}")
        print(f"Requirements     : {total_requirements}")
        print(f"Failed Chunks    : {failed_chunks}")
        print(f"Execution Time   : {duration:.2f} sec")
        print("=" * 100)

        return job