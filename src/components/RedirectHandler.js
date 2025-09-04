import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Typography, Alert, CircularProgress } from '@mui/material';

export const RedirectHandler = ({ urlService, logger }) => {
  const { shortCode } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  const handleRedirection = useCallback(async () => {
    try {
      const result = urlService.handleRedirection(shortCode);
      
      if (!result) {
        setStatus('error');
        setMessage('Short URL not found');
        logger.error('Redirection failed - URL not found', { shortCode });
        return;
      }
      
      if (result.expired) {
        setStatus('error');
        setMessage('This short URL has expired');
        logger.warn('Redirection failed - URL expired', { shortCode });
        return;
      }
      
      // Successful redirection
      setStatus('redirecting');
      setMessage(`Redirecting to: ${result.originalUrl}`);
      
      // Perform the actual redirect
      setTimeout(() => {
        window.location.href = result.originalUrl;
      }, 1000);
      
    } catch (error) {
      setStatus('error');
      setMessage('An error occurred during redirection');
      logger.error('Redirection error', { shortCode, error: error.message });
    }
  }, [shortCode, urlService, logger]);

  useEffect(() => {
    handleRedirection();
  }, [handleRedirection]);

  return (
    <Container maxWidth="sm" sx={{ mt: 8, textAlign: 'center' }}>
      {status === 'loading' && (
        <>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Processing your request...
          </Typography>
        </>
      )}
      
      {status === 'redirecting' && (
        <>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Redirecting...
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {message}
          </Typography>
        </>
      )}
      
      {status === 'error' && (
        <Alert severity="error">
          <Typography variant="h6">
            Redirection Failed
          </Typography>
          <Typography variant="body2">
            {message}
          </Typography>
        </Alert>
      )}
    </Container>
  );
};