import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { students } from "./schema.js";

export default {
  async fetch(request, env) {
  const url = new URL(request.url);

  // Serve the React frontend
  if (url.pathname !== "/api/students") {
    return env.ASSETS.fetch(request);
  }

  // Handle database operations
  const db = drizzle(env.DB);

    try {
      // READ: Retrieve all students
      if (request.method === "GET") {
        const data = await db.select().from(students);
        return Response.json(data);
      }

      // CREATE: Add a new student
      if (request.method === "POST") {
        const data = await request.json();

        if (!data.name || !data.email || !data.course) {
          return Response.json(
            { error: "All fields are required" },
            { status: 400 }
          );
        }

        await db.insert(students).values({
          name: data.name,
          email: data.email,
          course: data.course
        });

        return Response.json(
          { message: "Student added successfully" },
          { status: 201 }
        );
      }

      // UPDATE: Edit an existing student
      if (request.method === "PUT") {
        const id = Number(url.searchParams.get("id"));
        const data = await request.json();

        if (!Number.isInteger(id) || id < 1) {
          return Response.json(
            { error: "Invalid student ID" },
            { status: 400 }
          );
        }

        if (!data.name || !data.email || !data.course) {
          return Response.json(
            { error: "All fields are required" },
            { status: 400 }
          );
        }

        const updated = await db.update(students)
          .set({
            name: data.name,
            email: data.email,
            course: data.course
          })
          .where(eq(students.id, id))
          .returning();

        if (updated.length === 0) {
          return Response.json(
            { error: "Student not found" },
            { status: 404 }
          );
        }

        return Response.json({
          message: "Student updated successfully"
        });
      }

      // DELETE: Remove a student
      if (request.method === "DELETE") {
        const id = Number(url.searchParams.get("id"));

        if (!Number.isInteger(id) || id < 1) {
          return Response.json(
            { error: "Invalid student ID" },
            { status: 400 }
          );
        }

        const deleted = await db.delete(students)
          .where(eq(students.id, id))
          .returning();

        if (deleted.length === 0) {
          return Response.json(
            { error: "Student not found" },
            { status: 404 }
          );
        }

        return Response.json({
          message: "Student deleted successfully"
        });
      }

      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );

    } catch (error) {
      console.error(error);

      return Response.json(
        { error: "Server error" },
        { status: 500 }
      );
    }
  }
};