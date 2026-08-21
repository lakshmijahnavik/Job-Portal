// Calculate Jaccard similarity between job skills and applicant skills.
// Jaccard = intersection / union, which measures how much the two skill sets overlap.
/*const matchScore = (jobSkills = [], applicantSkills = []) => {
  const normalize = (skills) =>
    new Set(
      (Array.isArray(skills) ? skills : [])
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim().toLowerCase())
        .filter(Boolean)
    );

  const jobSet = normalize(jobSkills);
  const applicantSet = normalize(applicantSkills);

  if (jobSet.size === 0 && applicantSet.size === 0) {
    return 0;
  }

  let intersectionSize = 0;
  jobSet.forEach((skill) => {
    if (applicantSet.has(skill)) {
      intersectionSize += 1;
    }
  });

  const unionSize = new Set([...jobSet, ...applicantSet]).size;
  return Math.round((intersectionSize / unionSize) * 100);
};

module.exports = matchScore;*/
// Calculate Jaccard similarity between job skills and applicant skills.
// Supports both normal arrays and comma-separated skill strings.
const matchScore = (jobSkills = [], applicantSkills = []) => {
  const normalize = (skills) => {
    // Convert the input into an array first.
    const skillArray = Array.isArray(skills) ? skills : [skills];

    // Some existing records may store multiple skills inside one string,
    // such as "React,Node.js,HTML,CSS". Split those into individual skills.
    return new Set(
      skillArray
        .filter((skill) => typeof skill === "string")
        .flatMap((skill) => skill.split(","))
        .map((skill) => skill.trim().toLowerCase())
        .filter(Boolean)
    );
  };

  const jobSet = normalize(jobSkills);
  const applicantSet = normalize(applicantSkills);

  if (jobSet.size === 0 && applicantSet.size === 0) {
    return 0;
  }

  // Count skills that appear in both the job and applicant skill sets.
  let intersectionSize = 0;

  jobSet.forEach((skill) => {
    if (applicantSet.has(skill)) {
      intersectionSize += 1;
    }
  });

  // Union contains every unique skill from both sets.
  const unionSize = new Set([...jobSet, ...applicantSet]).size;

  return Math.round((intersectionSize / unionSize) * 100);
};

module.exports = matchScore;
