import { useState } from "react";
import { Chip, Grid, TextField } from "@material-ui/core";

// Small, dependency-free skills editor. The old material-ui-chip-input package
// is not compatible with Material UI v4, so this component handles Enter/delete
// explicitly and keeps the skills array in React state.
const SkillsInput = ({ skills = [], onChange, className }) => {
  const [input, setInput] = useState("");

  const addSkill = () => {
    const skill = input.trim();
    if (!skill) return;

    // Avoid duplicate skills while treating "React" and "react" as the same skill.
    const alreadyExists = skills.some(
      (existingSkill) =>
        String(existingSkill).trim().toLowerCase() === skill.toLowerCase()
    );

    if (!alreadyExists) {
      onChange([...skills, skill]);
    }
    setInput("");
  };

  const deleteSkill = (indexToDelete) => {
    onChange(skills.filter((_, index) => index !== indexToDelete));
  };

  return (
    <Grid item className={className}>
      <TextField
        label="Skills"
        variant="outlined"
        helperText="Type a skill and press Enter"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            addSkill();
          }
        }}
        onBlur={addSkill}
        fullWidth
      />
      <div style={{ marginTop: "10px" }}>
        {skills.map((skill, index) => (
          <Chip
            key={`${skill}-${index}`}
            label={skill}
            onDelete={() => deleteSkill(index)}
            style={{ margin: "3px" }}
          />
        ))}
      </div>
    </Grid>
  );
};

export default SkillsInput;
