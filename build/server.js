import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError, } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs';
import path from 'path';
import { TPService } from './api/client/tp.service.js';
import { SearchTool } from './tools/search/search.tool.js';
import { GetEntityTool } from './tools/entity/get.tool.js';
import { CreateEntityTool } from './tools/entity/create.tool.js';
import { UpdateEntityTool } from './tools/update/update.tool.js';
import { InspectObjectTool } from './tools/inspect/inspect.tool.js';
function loadConfig() {
    // Try environment variables first - check for access token first
    if (process.env.TP_DOMAIN && (process.env.TP_ACCESS_TOKEN || process.env.TP_TOKEN)) {
        return {
            domain: process.env.TP_DOMAIN,
            token: process.env.TP_ACCESS_TOKEN || process.env.TP_TOKEN
        };
    }
    // Try username/password from environment
    if (process.env.TP_DOMAIN && process.env.TP_USERNAME && process.env.TP_PASSWORD) {
        return {
            domain: process.env.TP_DOMAIN,
            credentials: {
                username: process.env.TP_USERNAME,
                password: process.env.TP_PASSWORD
            }
        };
    }
    // Fall back to config file
    const configPath = path.join(process.cwd(), 'config', 'targetprocess.json');
    if (!fs.existsSync(configPath)) {
        console.error('No configuration found. Please set environment variables (TP_DOMAIN with TP_ACCESS_TOKEN/TP_TOKEN or TP_USERNAME/TP_PASSWORD) or create config/targetprocess.json');
        throw new McpError(ErrorCode.InternalError, 'No configuration found. Please set environment variables (TP_DOMAIN with TP_ACCESS_TOKEN/TP_TOKEN or TP_USERNAME/TP_PASSWORD) or create config/targetprocess.json');
    }
    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        // Support both token at root level or in credentials
        if (config.token) {
            return {
                domain: config.domain,
                token: config.token
            };
        }
        return config;
    }
    catch (error) {
        console.error(`Error parsing config file: ${error instanceof Error ? error.message : String(error)}`);
        throw new McpError(ErrorCode.InternalError, `Error parsing config file: ${error instanceof Error ? error.message : String(error)}`);
    }
}
export class TargetProcessServer {
    server;
    service;
    tools;
    constructor() {
        // Initialize service
        const config = loadConfig();
        this.service = new TPService(config);
        // Initialize tools
        this.tools = {
            search: new SearchTool(this.service),
            get: new GetEntityTool(this.service),
            create: new CreateEntityTool(this.service),
            update: new UpdateEntityTool(this.service),
            inspect: new InspectObjectTool(this.service)
        };
        // Initialize server
        this.server = new Server({
            name: 'target-process-server',
            version: '0.1.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupHandlers();
        // Error handling
        this.server.onerror = (error) => console.error('[MCP Error]', error);
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
        // Initialize entity type cache in the background
        this.initializeCache();
    }
    /**
     * Initialize caches in the background to improve first-request performance
     */
    async initializeCache() {
        try {
            // Initialize entity type cache
            await this.service.initializeEntityTypeCache();
        }
        catch (error) {
            console.error('Cache initialization error:', error);
            // Non-fatal error, server can still function
        }
    }
    setupHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
            tools: [
                SearchTool.getDefinition(),
                GetEntityTool.getDefinition(),
                CreateEntityTool.getDefinition(),
                UpdateEntityTool.getDefinition(),
                InspectObjectTool.getDefinition(),
            ],
        }));
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            try {
                switch (request.params.name) {
                    case 'search_entities':
                        return await this.tools.search.execute(request.params.arguments);
                    case 'get_entity':
                        return await this.tools.get.execute(request.params.arguments);
                    case 'create_entity':
                        return await this.tools.create.execute(request.params.arguments);
                    case 'update_entity':
                        return await this.tools.update.execute(request.params.arguments);
                    case 'inspect_object':
                        return await this.tools.inspect.execute(request.params.arguments);
                    default:
                        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${request.params.name}`);
                }
            }
            catch (error) {
                if (error instanceof McpError) {
                    throw error;
                }
                return {
                    content: [
                        {
                            type: 'text',
                            text: `Target Process API error: ${error instanceof Error ? error.message : String(error)}`,
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        const timestamp = new Date().toISOString();
        console.error(`Target Process MCP server running on stdio (started at ${timestamp})`);
    }
}
