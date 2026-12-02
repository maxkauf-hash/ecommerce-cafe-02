import type { FastifyInstance } from "fastify";
import {
  completeUploadController,
  getUploadUrlController,
  presignUploadController,
  uploadFileController,
} from "../controllers/uploads.controller.js";

export async function uploadsRoutes(fastify: FastifyInstance) {
  fastify.post(
    "/uploads/presign",
    {
      schema: {
        tags: ["Uploads"],
        summary: "Create a presigned upload",
        description:
          "Returns a storage key and a presigned upload target (PUT or POST form) so the client can upload directly to Neon Object Storage.",
      },
    },
    presignUploadController,
  );

  fastify.post(
    "/uploads/complete",
    {
      schema: {
        tags: ["Uploads"],
        summary: "Confirm an upload",
        description:
          "Checks that the object exists in storage after a direct (presigned) upload. Returns the key to persist in the database.",
      },
    },
    completeUploadController,
  );

  fastify.get(
    "/uploads/url",
    {
      schema: {
        tags: ["Uploads"],
        summary: "Get a download URL",
        description:
          "Returns a permanent public URL for a public storage object.",
      },
    },
    getUploadUrlController,
  );

  fastify.post(
    "/uploads",
    {
      schema: {
        tags: ["Uploads"],
        summary: "Upload a file",
        description:
          "Accepts a multipart/form-data file and stores it in Neon Object Storage via the API.",
      },
    },
    uploadFileController,
  );
}
