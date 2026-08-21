import { useEffect, useState } from "react";
import {
  Grid,
  Paper,
  Typography,
  CircularProgress,
} from "@material-ui/core";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";

import apiList from "../../lib/apiList";

const RecruiterAnalytics = () => {
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(apiList.recruiterAnalytics, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((response) => setAnalytics(response.data))
      .catch((err) => {
        setError(
          err.response && err.response.data
            ? err.response.data.message
            : "Unable to load analytics"
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const chartData = analytics.map((job) => ({
    name: job.title.length > 18 ? `${job.title.slice(0, 18)}...` : job.title,
    Applied: job.statusBreakdown.applied,
    Shortlisted: job.statusBreakdown.shortlisted,
    Accepted: job.statusBreakdown.accepted,
    Rejected: job.statusBreakdown.rejected,
  }));

  if (loading) {
    return <CircularProgress />;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Grid container direction="column" spacing={3} style={{ width: "90%" }}>
      <Grid item>
        <Typography variant="h4">Recruiter Analytics</Typography>
        <Typography variant="body1">Application status breakdown by job</Typography>
      </Grid>

      <Grid item>
        <Paper style={{ padding: "30px" }}>
          {analytics.length === 0 ? (
            <Typography>No applications found for your jobs yet.</Typography>
          ) : (
            <ResponsiveContainer width="100%" height={420}>
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 70 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Applied" />
                <Bar dataKey="Shortlisted" />
                <Bar dataKey="Accepted" />
                <Bar dataKey="Rejected" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Paper>
      </Grid>

      {analytics.map((job) => (
        <Grid item key={job.jobId}>
          <Paper style={{ padding: "20px" }}>
            <Typography variant="h6">{job.title}</Typography>
            <Typography>Total applications: {job.totalApplications}</Typography>
            <Typography>Average applicant rating: {job.averageApplicantRating == null ? "N/A" : job.averageApplicantRating}</Typography>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export default RecruiterAnalytics;
