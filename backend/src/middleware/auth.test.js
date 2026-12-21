import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { requireAuth } from "./auth.js";

function createMockRes() {
    return {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(payload) {
            this.body = payload;
            return this;
        },
    };
}

test("requireAuth returns 401 when Authorization header is missing", () => {
    process.env.JWT_SECRET = "test-secret";
    const req = { headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    requireAuth(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("requireAuth returns 401 for non-Bearer headers", () => {
    process.env.JWT_SECRET = "test-secret";
    const req = { headers: { authorization: "Basic abc123" } };
    const res = createMockRes();
    let nextCalled = false;

    requireAuth(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("requireAuth returns 401 for invalid JWT", () => {
    process.env.JWT_SECRET = "test-secret";
    const req = { headers: { authorization: "Bearer not-a-real-token" } };
    const res = createMockRes();
    let nextCalled = false;

    requireAuth(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
});

test("requireAuth accepts a valid JWT and sets req.userId", () => {
    process.env.JWT_SECRET = "test-secret";
    const token = jwt.sign(
        { userId: "507f1f77bcf86cd799439011", email: "user@example.com" },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let nextCalled = false;

    requireAuth(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.userId, "507f1f77bcf86cd799439011");
    assert.equal(req.userEmail, "user@example.com");
});
