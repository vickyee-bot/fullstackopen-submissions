const Total = ({ course }) => {
  return (
    <>
      {/* <p>Number of exercises {exercises1 + exercises2 + exercises3}</p> */}
      <p>
        Number of exercises{" "}
        {course.parts.reduce((sum, part) => sum + part.exercises, 0)}
      </p>
    </>
  );
};

export default Total;
