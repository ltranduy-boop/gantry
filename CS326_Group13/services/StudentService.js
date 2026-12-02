import { Ok, Err, Some, None } from "../result.js";
import {
  getAll,
  create,
  findById,
  updateById,
  removeById,
} from "../repositories/StudentRepository.js";
import * as authRepository from "../repositories/authRepository.js";
import { toStudentDto } from "../dtos/mainDto.js";

const validateInput = ({ name, major }) => {
  if (!name || !major)
    return Err({ status: 400, message: "name and major are required" });
  return Ok({ name, major });
};

const checkPermission = (currUser, targetStudentId) => {
  if (!currUser || (currUser.role !== "admin" && currUser.role !== "student")) {
    return Err({
      status: 403,
      message: "You do not have permission to access this profile.",
    });
  } else {
    if (currUser && currUser.role === "admin") {
      return Ok(true);
    } else if (currUser && String(currUser.id) === String(targetStudentId)) {
      return Ok(true);
    } else
      return Err({
        status: 403,
        message: "You do not have permission to access this profile.",
      });
  }
};

export const get_student = async (currUser) => {
  if (!currUser || currUser.role !== "admin") {
    return Err({ status: 403, message: "Only admins can view all students." });
  }
  const students = (await getAll()).map(toStudentDto);
  return Ok(students);
};

export const createStudent = async (data) => {
  const result = validateInput(data);
  if (!result.ok) return result;

  const students = (await getAll()).map(toStudentDto);
  if (students.some((s) => s.name === result.value.name)) {
    return Err({ status: 409, message: "Student already exists" });
  }
  const result2 = await create(data);
  return Ok(toStudentDto(result2));
};

export const updateStudent = async (id, data, currUser) => {
  const found = await findById(id);
  if (!found) return Err({ status: 404, message: "Student ID not found" });

  const permission = checkPermission(currUser, id);
  if (!permission.ok) return permission;

  const result = validateInput(data);
  if (!result.ok) return result;
  const students = (await getAll()).map(toStudentDto);

  if (
    students.some(
      (s) => s.name === result.value.name && String(s.id) !== String(id),
    )
  ) {
    return Err({ status: 409, message: "Student already exists" });
  }
  const result2 = await updateById(id, data);
  const change_FullName_in_credential = await authRepository.updateById(id, {
    FullName: data.name,
    Major: data.major,
  });
  if (!change_FullName_in_credential)
    return Err({
      status: 500,
      message:
        "Attempted changing the name in student's account, but failed! The credential with this id does not exist",
    });
  return Ok(toStudentDto(result2));
};

export const deleteStudent = async (id, currUser) => {
  if (!currUser || currUser.role !== "admin") {
    return Err({
      status: 403,
      message: "Only admins can delete student records.",
    });
  }

  //const students = await getAll();
  const found = await findById(id);
  if (!found) return Err({ status: 404, message: "Student not found" });

  //block admin from deleting their own account
  if (currUser.id === String(found._id))
    return Err({ status: 403, message: "Admin record cannot be deleted." });

  const result2 = await removeById(id);
  const delete_matching_account_in_credential =
    await authRepository.removeById(id);
  if (!delete_matching_account_in_credential)
    return Err({
      status: 500,
      message:
        "Attempted changing the name in student's account, but failed! The credential with this id does not exist",
    });
  return Ok(result2);
};

export const get_student_by_id = async (id, currUser) => {
  const permission = checkPermission(currUser, id);
  if (!permission.ok) return permission;

  const cur = await findById(id);
  if (!cur) return Err({ status: 404, message: "Student not found" });
  return Ok(toStudentDto(cur));
};
