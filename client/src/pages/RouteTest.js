import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { 
  Box, 
  Paper, 
  Typography, 
  Button, 
  Grid,
  Card,
  CardContent,
  Divider 
} from '@mui/material';

const RouteTest = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom color="primary">
          🧪 Route Test Page
        </Typography>
        
        <Divider sx={{ my: 3 }} />
        
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Current Route Information
                </Typography>
                <Typography><strong>Pathname:</strong> {location.pathname}</Typography>
                <Typography><strong>Search:</strong> {location.search || 'None'}</Typography>
                <Typography><strong>Hash:</strong> {location.hash || 'None'}</Typography>
                <Typography><strong>Params:</strong> {JSON.stringify(params)}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Navigation Tests
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button 
                    variant="contained" 
                    onClick={() => navigate('/dashboard')}
                  >
                    Go to Dashboard
                  </Button>
                  <Button 
                    variant="contained" 
                    onClick={() => navigate('/incidents')}
                  >
                    Go to Incidents
                  </Button>
                  <Button 
                    variant="contained" 
                    color="secondary"
                    onClick={() => navigate('/incidents/new')}
                  >
                    Go to New Incident
                  </Button>
                  <Button 
                    variant="outlined" 
                    onClick={() => navigate(-1)}
                  >
                    Go Back
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Direct Links
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button 
                    variant="text" 
                    href="/dashboard"
                  >
                    /dashboard
                  </Button>
                  <Button 
                    variant="text" 
                    href="/incidents"
                  >
                    /incidents
                  </Button>
                  <Button 
                    variant="text" 
                    href="/incidents/new"
                  >
                    /incidents/new
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default RouteTest;