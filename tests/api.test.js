const tap = require("tap");
const supertest = require("supertest");
const app = require("../index");
const server = supertest(app);

// Helper function to get auth token
async function getAuthToken(role = 'organizer') {
  const userData = {
    email: `test${role}@example.com`,
    password: "password123",
    name: `Test ${role}`,
    role: role
  };

  await server.post("/auth/register").send(userData);
  const loginResponse = await server.post("/auth/login").send({
    email: userData.email,
    password: userData.password
  });

  return loginResponse.body.token;
}

// Auth Tests
tap.test("POST /auth/register", async (t) => {
  const newUser = {
    email: "newuser@example.com",
    password: "password123",
    name: "New User",
    role: "attendee"
  };
  const response = await server.post("/auth/register").send(newUser);
  t.equal(response.status, 201);
  t.hasOwnProp(response.body, "message");
  t.equal(response.body.message, "User registered successfully");
  t.end();
});

tap.test("POST /auth/register with invalid data", async (t) => {
  const invalidUser = {
    email: "invalid",
    password: "123",
    name: "",
    role: "invalid"
  };
  const response = await server.post("/auth/register").send(invalidUser);
  t.equal(response.status, 400);
  t.hasOwnProp(response.body, "errors");
  t.end();
});

tap.test("POST /auth/login", async (t) => {
  const loginData = {
    email: "newuser@example.com",
    password: "password123"
  };
  const response = await server.post("/auth/login").send(loginData);
  t.equal(response.status, 200);
  t.hasOwnProp(response.body, "token");
  t.type(response.body.token, "string");
  t.end();
});

tap.test("POST /auth/login with invalid credentials", async (t) => {
  const invalidLogin = {
    email: "nonexistent@example.com",
    password: "wrongpassword"
  };
  const response = await server.post("/auth/login").send(invalidLogin);
  t.equal(response.status, 400);
  t.hasOwnProp(response.body, "message");
  t.equal(response.body.message, "Invalid credentials");
  t.end();
});

// Event Tests
tap.test("GET /events", async (t) => {
  const response = await server.get("/events");
  t.equal(response.status, 200);
  t.type(response.body, "array");
  t.end();
});

tap.test("POST /events", async (t) => {
  const token = await getAuthToken('organizer');
  const newEvent = {
    title: "Test Event",
    date: "2025-12-01",
    time: "10:00",
    description: "Test event description"
  };
  const response = await server
    .post("/events")
    .set("Authorization", `Bearer ${token}`)
    .send(newEvent);
  t.equal(response.status, 201);
  t.hasOwnProp(response.body, "id");
  t.hasOwnProp(response.body, "title");
  t.equal(response.body.title, newEvent.title);
  t.end();
});

tap.test("POST /events with invalid data", async (t) => {
  const token = await getAuthToken('organizer');
  const invalidEvent = {
    title: "",
    date: "invalid",
    time: "",
    description: ""
  };
  const response = await server
    .post("/events")
    .set("Authorization", `Bearer ${token}`)
    .send(invalidEvent);
  t.equal(response.status, 400);
  t.hasOwnProp(response.body, "errors");
  t.end();
});

tap.test("POST /events without auth", async (t) => {
  const newEvent = {
    title: "Test Event",
    date: "2025-12-01",
    time: "10:00",
    description: "Test event description"
  };
  const response = await server.post("/events").send(newEvent);
  t.equal(response.status, 401);
  t.end();
});

tap.test("PUT /events/:id", async (t) => {
  const token = await getAuthToken('organizer');
  const updatedEvent = {
    title: "Updated Event",
    date: "2025-12-02",
    time: "11:00",
    description: "Updated description"
  };
  const response = await server
    .put("/events/1")
    .set("Authorization", `Bearer ${token}`)
    .send(updatedEvent);
  t.equal(response.status, 200);
  t.equal(response.body.title, updatedEvent.title);
  t.end();
});

tap.test("PUT /events/:id with invalid id", async (t) => {
  const token = await getAuthToken('organizer');
  const updatedEvent = {
    title: "Updated Event"
  };
  const response = await server
    .put("/events/999")
    .set("Authorization", `Bearer ${token}`)
    .send(updatedEvent);
  t.equal(response.status, 404);
  t.end();
});

tap.test("DELETE /events/:id", async (t) => {
  const token = await getAuthToken('organizer');
  const response = await server
    .delete("/events/1")
    .set("Authorization", `Bearer ${token}`);
  t.equal(response.status, 200);
  t.hasOwnProp(response.body, "message");
  t.equal(response.body.message, "Event deleted");
  t.end();
});

tap.test("DELETE /events/:id with invalid id", async (t) => {
  const token = await getAuthToken('organizer');
  const response = await server
    .delete("/events/999")
    .set("Authorization", `Bearer ${token}`);
  t.equal(response.status, 404);
  t.end();
});

tap.test("POST /events/:id/register", async (t) => {
  // First create an event
  const organizerToken = await getAuthToken('organizer');
  const newEvent = {
    title: "Registration Test Event",
    date: "2025-12-01",
    time: "10:00",
    description: "Test event for registration"
  };
  const eventResponse = await server
    .post("/events")
    .set("Authorization", `Bearer ${organizerToken}`)
    .send(newEvent);
  const eventId = eventResponse.body.id;

  // Now register as attendee
  const attendeeToken = await getAuthToken('attendee');
  const response = await server
    .post(`/events/${eventId}/register`)
    .set("Authorization", `Bearer ${attendeeToken}`);
  t.equal(response.status, 200);
  t.hasOwnProp(response.body, "message");
  t.equal(response.body.message, "Registered successfully");
  t.end();
});

tap.test("POST /events/:id/register with invalid id", async (t) => {
  const token = await getAuthToken('attendee');
  const response = await server
    .post("/events/999/register")
    .set("Authorization", `Bearer ${token}`);
  t.equal(response.status, 404);
  t.end();
});

tap.teardown(() => {
  process.exit(0);
});
