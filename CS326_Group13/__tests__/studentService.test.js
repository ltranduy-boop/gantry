import { afterEach, expect, jest, test } from "@jest/globals";
//start of jest.mockUnstable (test on mock database)
jest.unstable_mockModule("../repositories/StudentRepository.js", () => ({
  isValidId: jest.fn(() => true),
  getAll: jest.fn(() => []),
  findById: jest.fn(),
  create: jest.fn((data) => ({ _id: "fake-id", ...data })),
  updateById: jest.fn(),
  removeById: jest.fn(),
}));
jest.unstable_mockModule("../repositories/authRepository.js", () => ({
  updateById: jest.fn((id, data) => ({ _id: id, FullName: data.name })),
  removeById: jest.fn((id) => ({ _id: id })),
}));

const repo = await import("../repositories/StudentRepository.js");
const service = await import("../repositories/authRepository.js");
const {
  get_student,
  createStudent,
  updateStudent,
  deleteStudent,
  get_student_by_id,
} = await import("../services/StudentService.js");

afterEach(() => {
  repo.getAll.mockReset();
  repo.getAll.mockReturnValue([]);
  repo.findById.mockReset();
  repo.updateById.mockReset();
  service.updateById.mockReset();
  service.updateById.mockImplementation((id, data) => ({
    _id: id,
    FullName: data.name,
  }));
  service.removeById.mockReset();
  service.removeById.mockImplementation((id) => ({ _id: id }));
});

//start of get_student test
test("get_student should be available for those with admin", async () => {
  const result = await get_student({ id: "abc", role: "admin" }, "abc");
  const result_2 = await get_student({ id: "abcd", role: "admin" }, "abcd");

  expect(result.ok).toBe(true);
  expect(result_2.ok).toBe(true);
});

test("get_student should not be available for those without admin", async () => {
  const result = await get_student({ id: 10, role: "student" }, 10);
  const result_2 = await get_student(
    { id: "cde12_", role: "student" },
    "cde12_",
  );
  const result_3 = await get_student(null);
  const result_4 = await get_student({ id: "cde", role: "student" }, "cde");
  const result_5 = await get_student({ id: "abc", role: "admi" }, "abc");

  expect(result.ok).toBe(false);
  expect(result.error.status).toBe(403);
  expect(result_2.ok).toBe(false);
  expect(result_2.error.status).toBe(403);
  expect(result_3.ok).toBe(false);
  expect(result_3.error.status).toBe(403);
  expect(result_4.ok).toBe(false);
  expect(result_4.error.status).toBe(403);
  expect(result_5.ok).toBe(false);
  expect(result_5.error.status).toBe(403);
});
//end of get_student
//start of createStudent test

test("createStudent should reject if the input is invalid", async () => {
  const result_1 = await createStudent({ name: "", major: "something" });
  const result_2 = await createStudent({ name: "B", major: "" });
  const result_3 = await createStudent({ name: "", major: "" });

  expect(result_1.ok).toBe(false);
  expect(result_1.error.status).toBe(400);
  expect(result_2.ok).toBe(false);
  expect(result_2.error.status).toBe(400);
  expect(result_3.ok).toBe(false);
  expect(result_3.error.status).toBe(400);
});

test("createStudent should reject if there is a duplicate name", async () => {
  //should not have duplicate name
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id",
      name: "abc",
      major: "CS",
    },
  ]);
  const test_a = await createStudent({ name: "abc", major: "CS" });

  expect(test_a.ok).toBe(false);
  expect(test_a.error.status).toBe(409);
});

test("createStudent should accept if the input is valid", async () => {
  const result_1 = await createStudent({ name: "PCA", major: "CS" });
  const result_2 = await createStudent({ name: "BCA", major: "Math" });
  const result_3 = await createStudent({ name: "Isomap", major: "CS" });

  expect(result_1.ok).toBe(true);
  expect(result_1.value).toEqual({ id: "fake-id", name: "PCA", major: "CS" });
  expect(result_2.ok).toBe(true);
  expect(result_2.value).toEqual({ id: "fake-id", name: "BCA", major: "Math" });
  expect(result_3.ok).toBe(true);
  expect(result_3.value).toEqual({
    id: "fake-id",
    name: "Isomap",
    major: "CS",
  });
});

test("createStudent should accept if there is no duplicate", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id",
      name: "abc",
      major: "CS",
    },
  ]);
  const test_a = await createStudent({ name: "bca", major: "CS" });

  expect(test_a.ok).toBe(true);
  expect(test_a.value).toEqual({ id: "fake-id", name: "bca", major: "CS" });
});

//end of createStudent

//test for updateStudent

test("updateStudent should accept changes if admin is doing it", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "Math" },
    test_user,
  );

  expect(res.ok).toBe(true);
  expect(res.value).toEqual({
    id: "fake-id2",
    name: "abc",
    major: "Math",
  });
});
//Uh this test is kind of unecessary
test("updateStudent if admin make no changes", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "CS" },
    test_user,
  );

  expect(res.ok).toBe(true);
  expect(res.value).toEqual({
    id: "fake-id2",
    name: "abc",
    major: "CS",
  });
});

test("updateStudent should accept changes if that student is changing it", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id2", role: "student" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "Math" },
    test_user,
  );

  expect(res.ok).toBe(true);
  expect(res.value).toEqual({
    id: "fake-id2",
    name: "abc",
    major: "Math",
  });
});
//Again, this is unecessary
test("updateStudent should accept changes if that student make no changes", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id2", role: "student" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "CS" },
    test_user,
  );

  expect(res.ok).toBe(true);
  expect(res.value).toEqual({
    id: "fake-id2",
    name: "abc",
    major: "CS",
  });
});

test("updateStudent should not accept changes if other student is changing it", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id2",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id1", role: "student" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "Math" },
    test_user,
  );

  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(403);
});

test("updateStudent should reject if invalid ID is entered even with admin changing it", async () => {
  repo.getAll.mockReturnValueOnce(null);
  repo.findById.mockResolvedValueOnce(null);

  const test_user = { id: "fake-id", role: "admin" };
  const res = await updateStudent(
    "fake-id2",
    { name: "abc", major: "CS" },
    test_user,
  );
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(404);
  expect(res.error.message).toBe("Student ID not found");
});

test("updateStudent should not work with missing field", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id2",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValue({
    _id: "fake-id2",
    name: "abc",
    major: "CS",
  });
  repo.updateById.mockResolvedValue({
    _id: "fake-id2",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await updateStudent("fake-id2", { name: "abc" }, test_user);
  const res_2 = await updateStudent("fake-id2", { major: "Math" }, test_user);

  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(400);
  expect(res_2.ok).toBe(false);
  expect(res_2.error.status).toBe(400);
});

test("updateStudent should reject duplicate name", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id",
      name: "abc",
      major: "CS",
    },
    {
      _id: "fake-id2",
      name: "def",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await updateStudent(
    "fake-id",
    { name: "def", major: "Math" },
    test_user,
  );
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(409);
});

test("updateStudent should reject when role is neither admin nor student", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id2", role: "other" };
  const res = await updateStudent(
    "fake-id",
    { name: "def", major: "Math" },
    test_user,
  );
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(403);
});

test("when the student's name is updated, the FullName in credental with the matching id should be updated as well, preserving the synchronization", async () => {
  const Fake_storage_credentials = {
    _id: "fake-id1",
    Username: "abc",
    passwordHash: "xyz",
    FullName: "lol",
    Major: "CS",
    role: "student",
  };
  service.updateById.mockImplementationOnce((id, data) => {
    if (id !== Fake_storage_credentials._id) return null;
    Fake_storage_credentials.FullName = data.FullName;
    Fake_storage_credentials.Major = data.Major;
    return Fake_storage_credentials;
  });

  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "lol",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "lol",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id1",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id2", role: "admin" };
  const res = await updateStudent(
    "fake-id1",
    { name: "abc", major: "Math" },
    test_user,
  );
  expect(Fake_storage_credentials).toEqual({
    _id: "fake-id1",
    Username: "abc",
    passwordHash: "xyz",
    FullName: "abc",
    Major: "Math",
    role: "student",
  });
});

test("when the student's name is updated and there is no such credental with the matching id, updateStudent should reject even if the student still exists (ghost account)", async () => {
  const Fake_storage_credentials = {
    _id: "fake-id2",
    Username: "abc",
    passwordHash: "xyz",
    FullName: "lol",
    Major: "CS",
    role: "student",
  };
  service.updateById.mockImplementationOnce((id, data) => {
    if (id !== Fake_storage_credentials._id) return null;
    Fake_storage_credentials.FullName = data.FullName;
    Fake_storage_credentials.Major = data.Major;
    return Fake_storage_credentials;
  });

  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "lol",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "lol",
    major: "CS",
  });
  repo.updateById.mockResolvedValueOnce({
    _id: "fake-id1",
    name: "abc",
    major: "Math",
  });

  const test_user = { id: "fake-id2", role: "admin" };
  const res = await updateStudent(
    "fake-id1",
    { name: "abc", major: "Math" },
    test_user,
  );
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(500);
  expect(Fake_storage_credentials).toEqual({
    _id: "fake-id2",
    Username: "abc",
    passwordHash: "xyz",
    FullName: "lol",
    Major: "CS",
    role: "student",
  });
});
//end of test for updateStudent

//start of deleteStudent test

test("deleteStudent accept delete from admin", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await deleteStudent("fake-id1", test_user);

  expect(res.ok).toBe(true);
});

test("deleteStudent should not accept delete from the same student", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id1", role: "student" };
  const res = await deleteStudent("fake-id1", test_user);
  const res_1 = await deleteStudent("fake-id2", test_user);

  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(403);
  expect(res_1.ok).toBe(false);
  expect(res_1.error.status).toBe(403);
});

test("deleteStudent should reject if invalid student id is input", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce(null);

  const test_user = { id: "fake-id1", role: "admin" };
  const res = await deleteStudent("fake-id1", test_user);

  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(404);
});

test("deleteStudent should reject if admin is deleting their own record", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "abc",
    major: "CS",
  });

  const test_user = { id: "fake-id1", role: "admin" };
  const res = await deleteStudent("fake-id1", test_user);

  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(403);
  expect(res.error.message).toBe("Admin record cannot be deleted.");
});

test("when the student is deleted, the credental with the matching id should be deleted as well, preserving the synchronization", async () => {
  const Fake_storage_credentials = [
    {
      _id: "fake-id1",
      Username: "abc",
      passwordHash: "xyz",
      FullName: "lol",
      Major: "CS",
      role: "student",
    },
  ];
  service.removeById.mockImplementationOnce((id) => {
    if (id !== Fake_storage_credentials[0]._id) return null;
    const credential = Fake_storage_credentials.pop();
    return credential;
  });

  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "lol",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "lol",
    major: "CS",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await deleteStudent("fake-id1", test_user);

  expect(Fake_storage_credentials).toEqual([]);
});

test("when the student is deleted and there is no such credental with the matching id, deleteStudent should reject even when the student exists (ghost account)", async () => {
  const Fake_storage_credentials = [
    {
      _id: "fake-id2",
      Username: "abc",
      passwordHash: "xyz",
      FullName: "lol",
      Major: "CS",
      role: "student",
    },
  ];
  service.removeById.mockImplementationOnce((id) => {
    if (id !== Fake_storage_credentials[0]._id) return null;
    const credential = Fake_storage_credentials.pop();
    return credential;
  });

  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "lol",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce({
    _id: "fake-id1",
    name: "lol",
    major: "CS",
  });

  const test_user = { id: "fake-id", role: "admin" };
  const res = await deleteStudent("fake-id1", test_user);

  expect(Fake_storage_credentials).toEqual([
    {
      _id: "fake-id2",
      Username: "abc",
      passwordHash: "xyz",
      FullName: "lol",
      Major: "CS",
      role: "student",
    },
  ]);
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(500);
});

//end of deleteStudent test

//start of get_student_by_id test

test("get_student_by_id should return true if id exists (only the student assigned to it can see)", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  const test_user = { id: "fake-id1", role: "student" };
  const res = await get_student_by_id("fake-id1", test_user);
  expect(res.ok).toBe(true);
});

test("get_student_by_id should return false even if id exists when logged as a different user", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  const test_user = { id: "fake-id2", role: "student" };
  const res = await get_student_by_id("fake-id1", test_user);
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(403);
});

test("get_student_by_id should return true if they existed & being an admin", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  const test_user = { id: "fake-id", role: "admin" };
  const res = await get_student_by_id("fake-id1", test_user);
  expect(res.ok).toBe(true);
});

test("get_student_by_id should return false if they do not exist & being an admin", async () => {
  repo.getAll.mockReturnValueOnce([
    {
      _id: "fake-id1",
      name: "abc",
      major: "CS",
    },
  ]);
  repo.findById.mockReturnValueOnce(null);
  const test_user = { id: "fake-id", role: "admin" };
  const res = await get_student_by_id("fake-id2", test_user);
  expect(res.ok).toBe(false);
  expect(res.error.status).toBe(404);
});

//end of get_student_by_id test
