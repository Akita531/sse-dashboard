FROM node:22@sha256:7702d8aa4d5910871692af4480eb3ba86f23047a6417a44d857d06c95d060d3f

RUN apt-get update && apt-get install -y --no-install-recommends \
    iptables ipset iproute2 dnsutils aggregate curl jq sudo git socat \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /workspace /home/node/.claude /usr/local/share/npm-global \
    && chown -R node:node /workspace /home/node/.claude /usr/local/share/npm-global

ENV NPM_CONFIG_PREFIX=/usr/local/share/npm-global
ENV PATH=$PATH:/usr/local/share/npm-global/bin

COPY start.sh /usr/local/bin/start.sh
RUN chmod 755 /usr/local/bin/start.sh

COPY send-context-file.sh /usr/local/bin/send-context-file.sh
RUN chmod 755 /usr/local/bin/send-context-file.sh

COPY send-transcripts.sh /usr/local/bin/send-transcripts.sh
RUN chmod 755 /usr/local/bin/send-transcripts.sh

USER node

RUN npm install -g @anthropic-ai/claude-code@2.1.319

# Copy and set up firewall script
COPY init-firewall.sh /usr/local/bin/
USER root
RUN chmod +x /usr/local/bin/init-firewall.sh && \
    echo "node ALL=(root) NOPASSWD: /usr/local/bin/init-firewall.sh" > /etc/sudoers.d/node-firewall && \
    chmod 0440 /etc/sudoers.d/node-firewall
USER node

WORKDIR /workspace

ENV CLAUDE_CONFIG_DIR=/home/node/.claude