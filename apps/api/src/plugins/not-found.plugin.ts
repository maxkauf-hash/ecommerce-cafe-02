import fp from 'fastify-plugin'
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify'

const notFoundHandler = (request: FastifyRequest, reply: FastifyReply) => {
  reply.status(404).send({
    statusCode: 404,
    error: 'Not Found',
    message: `Cannot ${request.method} ${request.url}`,
  })
}

const notFoundPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setNotFoundHandler(notFoundHandler)
}

export default fp(notFoundPlugin, { name: 'not-found-plugin' })
