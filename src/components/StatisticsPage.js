import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip
} from '@mui/material';

export const StatisticsPage = ({ urlService, logger }) => {
  const [urlStats, setUrlStats] = useState([]);
  const [clickDetails, setClickDetails] = useState([]);

  const loadStatistics = useCallback(() => {
    const urls = urlService.getStoredUrls();
    const clicks = JSON.parse(localStorage.getItem('click_analytics') || '[]');
    
    setUrlStats(urls);
    setClickDetails(clicks);
  }, [urlService]);

  useEffect(() => {
    loadStatistics();
    logger.info('Statistics page viewed');
  }, [loadStatistics, logger]);

  const isExpired = (expiryDate) => {
    return new Date() > new Date(expiryDate);
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        URL Statistics
      </Typography>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Shortened URLs Overview
          </Typography>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Short Code</TableCell>
                  <TableCell>Original URL</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell>Expires</TableCell>
                  <TableCell>Total Clicks</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {urlStats.map((url) => (
                  <TableRow key={url.id}>
                    <TableCell>
                      <Typography variant="body2" component="code">
                        {url.shortCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {url.originalUrl}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {new Date(url.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {new Date(url.expiryDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={url.clickCount} 
                        color="primary" 
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={isExpired(url.expiryDate) ? 'Expired' : 'Active'}
                        color={isExpired(url.expiryDate) ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Detailed Click Analytics
          </Typography>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Short Code</TableCell>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>User Agent</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clickDetails.map((click, index) => (
                  <TableRow key={index}>
                    <TableCell>{click.shortCode}</TableCell>
                    <TableCell>
                      {new Date(click.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>{click.source}</TableCell>
                    <TableCell>{click.location}</TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap>
                        {click.userAgent.substring(0, 50)}...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Container>
  );
};