export const QUESTION =
  'In Express 5, if a route handler returns a Promise that rejects, does Express automatically forward the error?';

export const CORPUS = [
  { id: 'D1', source: 'Express 4 error handling', version: '4.x', text:
    'In Express 4, rejected Promises from asynchronous route handlers are not automatically passed to error-handling middleware. Applications must handle and forward these errors.' },
  { id: 'D2', source: 'Express 5 error handling', version: '5.x', text:
    'In Express 5, route handlers and middleware that return a Promise automatically forward rejections or thrown errors to error handling.' },
  { id: 'D3', source: 'Detached asynchronous callbacks', version: '5.x', text:
    'Errors thrown later inside independent callbacks, such as timers, require appropriate handling and are not automatically covered by a handler\'s returned Promise.' },
  { id: 'D4', source: 'Express 5 migration guidance', version: '5.x', text:
    'Express 5 introduces automatic error forwarding for rejected Promises returned by route handlers, unlike Express 4.' },
] as const;

export const MODEL_ID = 'onnx-community/all-MiniLM-L6-v2-ONNX';
