// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';
// import { GlobalExceptionFilter } from './common/exceptions/global-exception.filter';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);
  
//   // Apply global pipes and filters
//   app.useGlobalPipes(new ValidationPipe({
//     whitelist: true,
//     transform: true,
//     forbidNonWhitelisted: true,
//   }));
//   app.useGlobalFilters(new GlobalExceptionFilter());
  
//   // Enable CORS with proper configuration
//   app.enableCors({
//     origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
//     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
//     credentials: true,
//     allowedHeaders: 'Content-Type,Accept,Authorization',
//     preflightContinue: false,
//     optionsSuccessStatus: 204,
//   });
  
//   // Setup Swagger documentation
//   const config = new DocumentBuilder()
//     .setTitle('BMT API')
//     .setDescription('The BMT API description')
//     .setVersion('1.0')
//     .addBearerAuth()
//     .build();
  
//   const document = SwaggerModule.createDocument(app, config);
//   SwaggerModule.setup('api/docs', app, document);
  
//   await app.listen(process.env.PORT ?? 3000);
  
//   console.log(`Application is running on: ${await app.getUrl()}`);
//   console.log(`Swagger documentation is available at: ${await app.getUrl()}/api/docs`);
// }
// bootstrap();
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { GlobalExceptionFilter } from './common/exceptions/global-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Load allowed origins from environment
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : [];

  // ✅ Enable CORS with whitelist logic
  app.enableCors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman or curl)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`🚫 CORS blocked request from origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type,Accept,Authorization',
  });

  // ✅ Global validation & filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());

  // ✅ Swagger setup
  const config = new DocumentBuilder()
    .setTitle('BMT API')
    .setDescription('The BMT API description')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);

  console.log(`✅ Application running on: ${await app.getUrl()}`);
  console.log(`📘 Swagger docs: ${await app.getUrl()}/api/docs`);
  console.log(`🔒 Whitelisted origins: ${allowedOrigins.join(', ') || 'None (CORS disabled)'}`);
}
bootstrap();

