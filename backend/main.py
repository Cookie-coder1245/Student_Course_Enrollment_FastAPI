"""
Student Course Enrollment System - Backend API
FastAPI + SQLAlchemy (async) + SQLite

This file was rebuilt from the original app.py. Every behavioral fix is
explained in BACKEND_FIXES.txt at the project root.
"""

from contextlib import asynccontextmanager
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, ConfigDict
from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime, select, UniqueConstraint
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase, relationship, selectinload

# --------------------------------------------------------------------------
# Database setup
# --------------------------------------------------------------------------

DATABASE_URI = "sqlite+aiosqlite:///./student.db"
engine = create_async_engine(DATABASE_URI, echo=False)

# FIX: expire_on_commit=False. With the default (True), any object read again
# after a commit (e.g. returning a just-deleted row, or a row after another
# commit) is "expired" and SQLAlchemy tries to silently reload it from the DB
# the next time an attribute is touched. Under the async driver that reload
# cannot happen implicitly and raises `MissingGreenlet` / detached instance
# errors. Turning this off keeps already-loaded attributes usable for
# response serialization.
SessionLocal = async_sessionmaker(bind=engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


# --------------------------------------------------------------------------
# ORM Models
# --------------------------------------------------------------------------

class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)
    age = Column(Integer, nullable=False)

    enrollments = relationship(
        "Enrollment", back_populates="student", cascade="all, delete-orphan"
    )


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    duration = Column(Integer, nullable=False)
    fee = Column(Float, nullable=False)

    enrollments = relationship(
        "Enrollment", back_populates="course", cascade="all, delete-orphan"
    )


class Enrollment(Base):
    __tablename__ = "enrollments"
    __table_args__ = (
        # Prevent the same student being enrolled twice in the same course.
        UniqueConstraint("student_id", "course_id", name="uq_student_course"),
    )

    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    enrolled_at = Column(DateTime, default=datetime.utcnow)

    course = relationship("Course", back_populates="enrollments")
    student = relationship("Student", back_populates="enrollments")


async def get_db():
    async with SessionLocal() as db:
        yield db


# --------------------------------------------------------------------------
# App lifespan (creates tables on startup)
# --------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # FIX: the original file called `asyncio.run(create_tables())` at module
    # import time. That runs before the ASGI server even starts and, on some
    # servers/reload setups, raises "asyncio.run() cannot be called from a
    # running event loop". A lifespan handler is the correct FastAPI-native
    # place to run startup work inside the server's own event loop.
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(title="Student Course Enrollment API", lifespan=lifespan)

# FIX: CORS was missing entirely, so a React dev server on a different port
# (e.g. http://localhost:5173) would have every request blocked by the
# browser. Wide open here since this is a local student project; restrict
# allow_origins in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"status": "ok", "service": "Student Course Enrollment API"}


# --------------------------------------------------------------------------
# Pydantic Schemas - Students
# --------------------------------------------------------------------------

class StudentCreate(BaseModel):
    name: str
    email: EmailStr
    age: int


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    age: Optional[int] = None


class StudentResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    age: int

    model_config = ConfigDict(from_attributes=True)


# --------------------------------------------------------------------------
# Student routes
# --------------------------------------------------------------------------

@app.post("/students", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(student: StudentCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(Student).where(Student.email == student.email))
    if existing.scalars().first() is not None:
        raise HTTPException(status_code=409, detail="A student with this email already exists")

    std = Student(name=student.name, age=student.age, email=student.email)
    db.add(std)
    await db.commit()
    await db.refresh(std)
    return std


@app.get("/students", response_model=list[StudentResponse])
async def get_all_students(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student))
    return result.scalars().all()


@app.get("/students/{student_id}", response_model=StudentResponse)
async def get_one_student(student_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student).where(Student.id == student_id))
    student = result.scalars().first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@app.patch("/students/{student_id}", response_model=StudentResponse)
async def update_student_partial(
    student_id: int, student: StudentUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Student).where(Student.id == student_id))
    std = result.scalars().first()
    if std is None:
        raise HTTPException(status_code=404, detail="Student not found")

    if student.age is not None:
        std.age = student.age
    if student.name is not None:
        std.name = student.name
    if student.email is not None:
        std.email = student.email

    await db.commit()
    await db.refresh(std)
    return std


@app.put("/students/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: int, student: StudentCreate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Student).where(Student.id == student_id))
    std = result.scalars().first()
    if std is None:
        raise HTTPException(status_code=404, detail="Student not found")

    std.name = student.name
    std.email = student.email
    std.age = student.age

    await db.commit()
    await db.refresh(std)
    return std


@app.delete("/students/{student_id}", response_model=StudentResponse)
async def delete_student(student_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student).where(Student.id == student_id))
    std = result.scalars().first()
    if std is None:
        raise HTTPException(status_code=404, detail="Student not found")

    # FIX: build the response schema BEFORE deleting/committing. Serializing
    # an ORM object after it has been deleted+committed touches its
    # attributes, which (combined with the expire_on_commit fix above) is now
    # safe either way, but reading it first is the clearest, safest order.
    response = StudentResponse.model_validate(std)

    await db.delete(std)
    await db.commit()
    return response


@app.delete("/students")
async def delete_all_students(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Student))
    students = result.scalars().all()

    for student in students:
        await db.delete(student)

    await db.commit()
    return {"message": "All students deleted successfully"}


# --------------------------------------------------------------------------
# Pydantic Schemas - Courses
# --------------------------------------------------------------------------

class CourseCreate(BaseModel):
    title: str
    duration: int
    fee: float


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    duration: Optional[int] = None
    fee: Optional[float] = None


class CourseResponse(BaseModel):
    id: int
    title: str
    duration: int
    fee: float

    model_config = ConfigDict(from_attributes=True)


# --------------------------------------------------------------------------
# Course routes
# --------------------------------------------------------------------------

@app.post("/courses", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
async def create_course(course: CourseCreate, db: AsyncSession = Depends(get_db)):
    new_course = Course(title=course.title, duration=course.duration, fee=course.fee)
    db.add(new_course)
    await db.commit()
    await db.refresh(new_course)
    return new_course


@app.get("/courses", response_model=list[CourseResponse])
async def get_all_courses(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course))
    return result.scalars().all()


@app.get("/courses/{course_id}", response_model=CourseResponse)
async def get_course(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalars().first()
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@app.patch("/courses/{course_id}", response_model=CourseResponse)
async def update_course_partial(
    course_id: int, course: CourseUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    existing_course = result.scalars().first()
    if existing_course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    if course.title is not None:
        existing_course.title = course.title
    if course.duration is not None:
        existing_course.duration = course.duration
    if course.fee is not None:
        existing_course.fee = course.fee

    await db.commit()
    await db.refresh(existing_course)
    return existing_course


@app.put("/courses/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: int, course: CourseCreate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    existing_course = result.scalars().first()
    if existing_course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    existing_course.title = course.title
    existing_course.duration = course.duration
    existing_course.fee = course.fee

    await db.commit()
    await db.refresh(existing_course)
    return existing_course


@app.delete("/courses/{course_id}", response_model=CourseResponse)
async def delete_course(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalars().first()
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    response = CourseResponse.model_validate(course)
    await db.delete(course)
    await db.commit()
    return response


@app.delete("/courses")
async def delete_all_courses(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Course))
    courses = result.scalars().all()

    for course in courses:
        await db.delete(course)

    await db.commit()
    return {"message": "All courses deleted successfully"}


# --------------------------------------------------------------------------
# Pydantic Schemas - Enrollments
# --------------------------------------------------------------------------

class EnrollmentCreate(BaseModel):
    student_id: int
    course_id: int


class EnrollmentResponse(BaseModel):
    id: int
    student_id: int
    course_id: int
    enrolled_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EnrollmentDetail(BaseModel):
    id: int
    enrolled_at: datetime
    student: StudentResponse
    course: CourseResponse

    model_config = ConfigDict(from_attributes=True)


# --------------------------------------------------------------------------
# Enrollment routes
# --------------------------------------------------------------------------

@app.post("/enrollments", response_model=EnrollmentResponse, status_code=status.HTTP_201_CREATED)
async def create_enrollment(enroll: EnrollmentCreate, db: AsyncSession = Depends(get_db)):
    # FIX: the original code referenced `student.id` / `Course.id` (the class
    # itself, and a variable that didn't exist yet) instead of the incoming
    # `enroll.student_id` / `enroll.course_id`, and used `.scalar()` (which
    # doesn't exist on a Result) instead of `.scalars()`. This endpoint could
    # not have run at all before.
    student_result = await db.execute(select(Student).where(Student.id == enroll.student_id))
    student = student_result.scalars().first()

    course_result = await db.execute(select(Course).where(Course.id == enroll.course_id))
    course = course_result.scalars().first()

    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    existing = await db.execute(
        select(Enrollment).where(
            Enrollment.student_id == student.id, Enrollment.course_id == course.id
        )
    )
    if existing.scalars().first() is not None:
        raise HTTPException(status_code=409, detail="Student is already enrolled in this course")

    # FIX: enrolled_at was never set on the model instance (and had no
    # default), so it was always NULL despite the response schema requiring
    # a datetime.
    enrollment = Enrollment(student=student, course=course, enrolled_at=datetime.utcnow())

    db.add(enrollment)
    await db.commit()
    await db.refresh(enrollment)
    return enrollment


@app.get("/enrollments", response_model=list[EnrollmentResponse])
async def get_all_enrollments(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Enrollment))
    return result.scalars().all()


@app.get("/enrollments/details", response_model=list[EnrollmentDetail])
async def enrollment_details(db: AsyncSession = Depends(get_db)):
    # FIX: `result.scalars.all()` was missing the call parentheses on
    # `.scalars()`, which would have raised a TypeError (or returned a bound
    # method object) at runtime, and used joinedload without `.unique()`,
    # which SQLAlchemy raises on for collection joins.
    result = await db.execute(
        select(Enrollment).options(
            selectinload(Enrollment.student), selectinload(Enrollment.course)
        )
    )
    return result.scalars().all()


@app.get("/enrollments/{enrollment_id}", response_model=EnrollmentResponse)
async def get_enrollment(enrollment_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Enrollment).where(Enrollment.id == enrollment_id))
    enrollment = result.scalars().first()
    if enrollment is None:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    return enrollment


@app.delete("/enrollments/{enrollment_id}", response_model=EnrollmentResponse)
async def delete_enrollment(enrollment_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Enrollment).where(Enrollment.id == enrollment_id))
    enrollment = result.scalars().first()
    if enrollment is None:
        raise HTTPException(status_code=404, detail="Enrollment not found")

    response = EnrollmentResponse.model_validate(enrollment)

    # FIX: the original code called `db.delete(enrollment)` without `await`
    # (delete() is a plain sync method in SQLAlchemy's async API, so that part
    # was actually fine) but then called `await db.refresh(enrollment)` AFTER
    # deleting + committing - refreshing re-queries the row from the DB, and
    # since the row no longer exists this raises an error. Refresh after
    # delete never makes sense and has been removed.
    await db.delete(enrollment)
    await db.commit()
    return response


@app.get("/students/{student_id}/enrollments", response_model=list[EnrollmentResponse])
async def get_student_enrollments(student_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Student).options(selectinload(Student.enrollments)).where(Student.id == student_id)
    )
    student = result.scalars().first()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    return student.enrollments


@app.get("/courses/{course_id}/enrollments", response_model=list[EnrollmentResponse])
async def get_course_enrollments(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Course).options(selectinload(Course.enrollments)).where(Course.id == course_id)
    )
    course = result.scalars().first()
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course.enrollments


@app.get("/enrollments/{enrollment_id}/student", response_model=StudentResponse)
async def get_enrollment_student(enrollment_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Enrollment)
        .options(selectinload(Enrollment.student))
        .where(Enrollment.id == enrollment_id)
    )
    enrollment = result.scalars().first()
    if enrollment is None:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    return enrollment.student
