import grpc from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';

const { SupervisorMiddleware, HttpHooks } = grpc.loadPackageDefinition(loadSync('supervisor_middleware.proto', {
  keepCase: true, enums: String, longs: Number, oneofs: true,
})).openshell.middleware.v1;

const name = 'demo-filter';
const capabilities = [
  'openshell.supervisor-middleware.contract',
  'openshell.supervisor-middleware.http-hooks',
];

function evaluateHttpResponseHook(call) {
  function block(reason_code) {
    call.write({ block_delivery: { diagnostics: { reason_code } } });
    call.end();
  }

  // Dopiero whole_body po begin potwierdza, że mamy całą treść.
  let expected = 'preflight';
  call.on('data', ({ event, preflight, whole_body }) => {
    if (call.writableEnded) return;
    if (event === 'session_end') return call.end();
    if (event !== expected) return block('cannot_inspect');

    if (event === 'preflight') {
      const limit = preflight.limits?.max_whole_body_bytes;
      if (!limit || !preflight.permitted_body_modes?.includes('HTTP_BODY_MODE_WHOLE_BODY')) {
        return block('cannot_inspect');
      }
      expected = 'begin';
      call.write({ preflight_result: { inspect: { whole_body: { max_body_bytes: limit } } } });
    } else if (event === 'begin') {
      expected = 'whole_body';
    } else {
      const body = whole_body.data?.toString('latin1') ?? '';
      if (/demo_sales_[A-Za-z0-9_]+/.test(body)) return block('demo_key_detected');
      call.write({ whole_body_result: { unchanged: {} } });
      call.end();
    }
  });
  call.on('end', () => call.end());
}

function describe({ request: { gateway } }, reply) {
  if (gateway?.protocol_version?.major !== 1 ||
      !capabilities.every(cap => gateway.supported_capabilities?.includes(cap)) ||
      gateway.required_capabilities?.some(cap => !capabilities.includes(cap))) {
    return reply({ code: grpc.status.FAILED_PRECONDITION, message: 'Incompatible middleware protocol' });
  }
  reply(null, {
    name,
    bindings: [{
      operation: 'SUPERVISOR_MIDDLEWARE_OPERATION_HTTP_RESPONSE',
      phase: 'SUPERVISOR_MIDDLEWARE_PHASE_PRE_RETURN', max_payload_bytes: 4 * 1024 * 1024,
    }],
    extension: {
      protocol_version: { major: 1, minor: 0 },
      implementation_name: name, implementation_version: '1.0.0',
      supported_capabilities: capabilities, required_capabilities: capabilities,
    },
  });
}

const server = new grpc.Server({ 'grpc.max_receive_message_length': 4.5 * 1024 * 1024 });
server.addService(SupervisorMiddleware.service, {
  describe, validateConfig: (_call, reply) => reply(null, { valid: true }),
});
server.addService(HttpHooks.service, { evaluateHttpResponseHook });
server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), error => {
  if (error) throw error;
});
