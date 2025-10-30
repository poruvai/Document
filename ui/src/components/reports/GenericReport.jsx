import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const GenericReport = () => {
    const location = useLocation();
    const menuItem = location.state?.menuItem;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [reportData, setReportData] = useState(null);

    const fetchReportData = async () => {
        if (!menuItem || !menuItem.id) return;

        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_BASE}/api/reports/data/${menuItem.id}`);

            if (!response.ok) {
                throw new Error(`Failed to fetch report data: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                setReportData(result.data);
            } else {
                throw new Error(result.message || 'Failed to fetch report data');
            }
        } catch (err) {
            console.error('Error fetching report data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportData();
    }, [menuItem?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!menuItem) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="warning">No menu item selected</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Paper sx={{ p: 3 }}>
                <Typography variant="h4" gutterBottom>
                    {menuItem.caption}
                </Typography>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                )}

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {reportData && !loading && (
                    <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            Description: {reportData.description}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" gutterBottom>
                            Last Updated: {new Date(reportData.lastUpdated).toLocaleString()}
                        </Typography>

                        {reportData.data && reportData.data.length > 0 ? (
                            <TableContainer sx={{ mt: 3 }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            {reportData.columns.map((column, index) => (
                                                <TableCell key={index}>{column}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {reportData.data.map((row, rowIndex) => (
                                            <TableRow key={rowIndex}>
                                                {Object.values(row).map((value, cellIndex) => (
                                                    <TableCell key={cellIndex}>{value}</TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (
                            <Alert severity="info" sx={{ mt: 3 }}>
                                No data available for this report
                            </Alert>
                        )}
                    </Box>
                )}
            </Paper>
        </Box>
    );
};

export default GenericReport;
