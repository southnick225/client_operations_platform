import expressApp from './app.js';

const PORT = process.env.PORT || 3000;

const server = expressApp.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
  } else {
    console.error('Server failed to start:', error);
  }

  process.exit(1);
});
