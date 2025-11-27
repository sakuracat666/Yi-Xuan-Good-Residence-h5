<style lang="less" scoped>
.ai-assistant-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(
    135deg,
    var(--bg-gradient-start) 0%,
    var(--bg-gradient-end) 100%
  );
  position: relative;
  transition: all 0.3s ease;

  /* 深色模式专属样式 */
  :root.dark & {
    background: var(--gradient-bg-dark);
    color: #f5f5f5;
  }

  // 顶部装饰条
  .top-decoration {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(
      90deg,
      var(--assistant-gradient-start) 0%,
      var(--assistant-gradient-end) 50%,
      var(--assistant-gradient-start) 100%
    );
    background-size: 200% 100%;
    animation: gradient-flow 3s ease-in-out infinite;
    z-index: 1000;

    /* 深色模式下的装饰条 */
    :root.dark & {
      background: linear-gradient(
        90deg,
        var(--brand-gradient-start) 0%,
        var(--brand-gradient-end) 50%,
        var(--brand-gradient-start) 100%
      );
      box-shadow: 0 0 8px rgba(191, 155, 48, 0.5);
    }
  }

  .chat-history {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 20px 16px;
    padding-top: 10px;
    padding-bottom: 120px;
    scroll-behavior: smooth;
    max-height: calc(100vh - 140px);
    min-height: 0;

    /* 优化滚动条样式 */
    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: rgba(212, 197, 169, 0.1);
      border-radius: 10px;

      /* 深色模式下的滚动条轨道 */
      :root.dark & {
        background: rgba(42, 42, 42, 0.5);
      }
    }

    &::-webkit-scrollbar-thumb {
      background: linear-gradient(135deg, #d4c5a9, #ffe778);
      border-radius: 10px;
      transition: all 0.3s ease;

      /* 深色模式下的滚动条滑块 */
      :root.dark & {
        background: linear-gradient(135deg, #bf9b30, #d4a017);
      }
    }

    &::-webkit-scrollbar-thumb:hover {
      background: linear-gradient(135deg, #ffe778, #d4c5a9);
      transform: scaleX(1.2);

      /* 深色模式下的hover效果 */
      :root.dark & {
        background: linear-gradient(135deg, #d4a017, #bf9b30);
      }
    }

    .chat-controls {
      position: sticky;
      top: 0;
      right: 0;
      z-index: 100;
      display: flex;
      justify-content: flex-end;
      margin-bottom: 16px;

      .clear-chat-btn {
        padding: 8px 12px;
        background: linear-gradient(
          135deg,
          rgba(232, 233, 234, 0.9) 0%,
          rgba(209, 211, 214, 0.9) 100%
        );
        border: 1px solid rgba(209, 211, 214, 0.3);
        border-radius: 16px;
        font-size: 12px;
        color: #666;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 4px;
        backdrop-filter: blur(10px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

        /* 深色模式下的清空按钮 */
        :root.dark & {
          background: linear-gradient(
            135deg,
            rgba(42, 42, 42, 0.9) 0%,
            rgba(60, 60, 60, 0.9) 100%
          );
          border: 1px solid rgba(191, 155, 48, 0.3);
          color: #bf9b30;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(209, 211, 214, 0.3);
          background: linear-gradient(
            135deg,
            rgba(209, 211, 214, 0.9) 0%,
            rgba(232, 233, 234, 0.9) 100%
          );
          color: #333;

          /* 深色模式下的hover效果 */
          :root.dark & {
            background: linear-gradient(
              135deg,
              rgba(60, 60, 60, 0.9) 0%,
              rgba(42, 42, 42, 0.9) 100%
            );
            color: #d4a017;
            box-shadow: 0 4px 12px rgba(191, 155, 48, 0.4);
          }
        }

        &:active {
          transform: translateY(0);
          box-shadow: 0 2px 6px rgba(209, 211, 214, 0.2);

          /* 深色模式下的active效果 */
          :root.dark & {
            box-shadow: 0 2px 6px rgba(191, 155, 48, 0.3);
          }
        }
      }
    }

    .welcome-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 65vh;
      text-align: center;
      padding: 30px 20px;

      // 位置徽章
      .location-badge {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 6px 14px;
        background: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(212, 197, 169, 0.3);
        border-radius: 20px;
        font-size: 12px;
        color: #666;
        cursor: pointer;
        transition: all 0.3s ease;
        margin-bottom: 20px;
        backdrop-filter: blur(10px);

        :root.dark & {
          background: rgba(42, 42, 42, 0.8);
          border: 1px solid rgba(191, 155, 48, 0.3);
          color: #ccc;
        }

        &:hover {
          background: rgba(212, 197, 169, 0.2);
          border-color: rgba(212, 197, 169, 0.5);
          transform: translateY(-1px);

          :root.dark & {
            background: rgba(191, 155, 48, 0.2);
            border-color: rgba(191, 155, 48, 0.5);
          }
        }

        &:active {
          transform: scale(0.98);
        }

        .location-disabled {
          color: #999;
        }

        .refresh-icon {
          margin-left: 2px;
          opacity: 0.5;
        }

        &:hover .refresh-icon {
          opacity: 1;
        }
      }

      .welcome-icon {
        position: relative;
        margin-bottom: 30px;
        padding: 30px;
        background: linear-gradient(135deg, #d4c5a9 0%, #ffe778 100%);
        border-radius: 50%;
        box-shadow: 0 10px 40px rgba(212, 197, 169, 0.4),
          0 0 0 10px rgba(255, 255, 255, 0.1),
          0 0 0 20px rgba(255, 255, 255, 0.05);
        animation: float 4s ease-in-out infinite;

        .icon-sparkle {
          position: absolute;
          top: -5px;
          right: -5px;
          width: 20px;
          height: 20px;
          background: radial-gradient(circle, #ffd700 0%, #ffeb3b 100%);
          border-radius: 50%;
          animation: sparkle 2s ease-in-out infinite;

          &::before {
            content: "✨";
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 12px;
            animation: twinkle 1.5s ease-in-out infinite;
          }
        }
      }

      .welcome-title {
        font-size: 32px;
        font-weight: 800;
        margin-bottom: 16px;
        background: linear-gradient(
          135deg,
          #6b5b47 0%,
          #8b6f47 50%,
          #6b5b47 100%
        );
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        letter-spacing: 2px;
        text-shadow: 0 2px 10px rgba(107, 91, 71, 0.2);

        /* 深色模式下的标题 */
        :root.dark & {
          background: linear-gradient(
            135deg,
            #bf9b30 0%,
            #d4a017 50%,
            #bf9b30 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-shadow: 0 2px 10px rgba(191, 155, 48, 0.3);
        }
      }

      .welcome-subtitle {
        font-size: 16px;
        color: #666;
        line-height: 1.8;
        max-width: 320px;
        margin-bottom: 30px;
        opacity: 0.9;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

        /* 深色模式下的副标题 */
        :root.dark & {
          color: #cccccc;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        }
      }

      // 快捷问题入口
      .quick-questions {
        margin-top: 20px;
        width: 100%;
        max-width: 320px;

        .quick-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;

          .quick-btn {
            padding: 10px 16px;
            background: linear-gradient(
              135deg,
              rgba(255, 255, 255, 0.8) 0%,
              rgba(248, 249, 250, 0.8) 100%
            );
            border: 1px solid rgba(212, 197, 169, 0.4);
            border-radius: 20px;
            font-size: 13px;
            color: #555;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            backdrop-filter: blur(10px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

            :root.dark & {
              background: linear-gradient(
                135deg,
                rgba(42, 42, 42, 0.8) 0%,
                rgba(60, 60, 60, 0.8) 100%
              );
              border: 1px solid rgba(191, 155, 48, 0.3);
              color: #ccc;
            }

            &:hover {
              transform: translateY(-2px);
              box-shadow: 0 4px 16px rgba(212, 197, 169, 0.3);
              background: linear-gradient(135deg, #d4c5a9 0%, #ffe778 100%);
              color: #2c2c2c;
              border-color: transparent;

              :root.dark & {
                box-shadow: 0 4px 16px rgba(191, 155, 48, 0.4);
                background: linear-gradient(135deg, #bf9b30 0%, #d4a017 100%);
                color: #1a1a1a;
              }
            }

            &:active {
              transform: translateY(0);
              box-shadow: 0 2px 8px rgba(212, 197, 169, 0.2);
            }
          }
        }
      }
    }

    .message-item {
      margin-bottom: 24px;
      animation: fadeInUp 0.5s ease-out;

      &.fade-in {
        animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      }

      &:last-child {
        margin-bottom: 30px;
      }

      .user-message {
        display: flex;
        justify-content: flex-end;
        align-items: flex-end;
        gap: 12px;

        .user-content {
          background: var(--glass-bg);
          color: #2c2c2c;
          border-radius: var(--border-radius-lg) var(--border-radius-lg) 8px
            var(--border-radius-lg);
          max-width: 75%;
          min-width: 140px;
          box-shadow: var(--glass-shadow);
          position: relative;
          word-break: break-word;
          overflow-wrap: break-word;
          backdrop-filter: blur(var(--glass-blur));
          border: 1px solid var(--glass-border);

          .message-text {
            padding: 16px 20px 8px;
            font-size: 15px;
            line-height: 1.6;
            font-weight: 500;
          }

          .message-time {
            padding: 0 20px 12px;
            font-size: 11px;
            color: rgba(44, 44, 44, 0.6);
            text-align: right;
          }

          &::before {
            content: "";
            position: absolute;
            bottom: 0;
            right: -7px;
            width: 0;
            height: 0;
            border: 8px solid transparent;
            border-top-color: #e3f2fd;
            border-left-color: #e3f2fd;
            filter: drop-shadow(2px 2px 4px rgba(0, 0, 0, 0.06));
          }
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #e8dcc6 0%, #d4c5a9 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6b5b47;
          box-shadow: 0 4px 15px rgba(212, 197, 169, 0.4),
            0 0 0 3px rgba(255, 255, 255, 0.8);
          transition: all 0.3s ease;

          &:hover {
            transform: scale(1.05);
            box-shadow: 0 6px 20px rgba(212, 197, 169, 0.5),
              0 0 0 3px rgba(255, 255, 255, 0.9);
          }
        }
      }

      .ai-message {
        display: flex;
        justify-content: flex-start;
        align-items: flex-end;
        gap: 12px;

        .ai-avatar {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #ffe778 0%, #a584c7 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 15px rgba(200, 162, 200, 0.4),
            0 0 0 3px rgba(255, 255, 255, 0.8);
          position: relative;
          transition: all 0.3s ease;

          &.loading {
            animation: pulse 2s ease-in-out infinite;
          }

          .avatar-pulse {
            position: absolute;
            top: -3px;
            right: -3px;
            left: -3px;
            bottom: -3px;
            border: 2px solid rgba(200, 162, 200, 0.6);
            border-radius: 50%;
            animation: avatarPulse 2s ease-in-out infinite;
          }
        }

        .ai-content {
          background: var(--glass-bg);
          color: #2c2c2c;
          border-radius: var(--border-radius-lg) var(--border-radius-lg)
            var(--border-radius-lg) 8px;
          max-width: 80%;
          min-width: 160px;
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          position: relative;
          word-break: break-word;
          overflow-wrap: break-word;
          backdrop-filter: blur(var(--glass-blur));

          /* 深色模式下AI消息内容 */
          :root.dark & {
            color: #f5f5f5;
          }

          .message-time {
            padding: 8px 20px 12px;
            font-size: 11px;
            color: rgba(44, 44, 44, 0.5);
            text-align: left;
            border-top: 1px solid rgba(200, 162, 200, 0.1);
            margin-top: 8px;

            /* 深色模式下的时间戳 */
            :root.dark & {
              color: rgba(245, 245, 245, 0.6);
              border-top: 1px solid rgba(191, 155, 48, 0.2);
            }
          }

          &::before {
            content: "";
            position: absolute;
            bottom: 0;
            left: -7px;
            width: 0;
            height: 0;
            border: 8px solid transparent;
            border-top-color: #e3f2fd;
            border-right-color: #e3f2fd;
            filter: drop-shadow(-2px 2px 4px rgba(0, 0, 0, 0.06));

            /* 深色模式下的小三角 */
            :root.dark & {
              border-top-color: #2a2a2a;
              border-right-color: #2a2a2a;
              filter: drop-shadow(-2px 2px 4px rgba(0, 0, 0, 0.3));
            }
          }
        }
      }

      .message-content {
        padding: 18px 22px;
        font-size: 15px;
        line-height: 1.7;
        word-wrap: break-word;
        word-break: break-word;
        overflow-wrap: break-word;
        font-weight: 400;
        white-space: pre-wrap;

        // 房源链接样式
        :deep(.room-link),
        :deep(.apartment-link) {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          margin: 2px 0;
          background: linear-gradient(
            135deg,
            rgba(64, 158, 255, 0.1) 0%,
            rgba(100, 181, 246, 0.1) 100%
          );
          border: 1px solid rgba(64, 158, 255, 0.3);
          border-radius: 16px;
          color: #409eff !important;
          text-decoration: none !important;
          font-weight: 500;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.3s ease;

          :root.dark & {
            background: linear-gradient(
              135deg,
              rgba(64, 158, 255, 0.15) 0%,
              rgba(100, 181, 246, 0.15) 100%
            );
            border: 1px solid rgba(64, 158, 255, 0.4);
            color: #64b5f6 !important;
          }

          &:hover {
            background: linear-gradient(135deg, #409eff 0%, #64b5f6 100%);
            color: #ffffff !important;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);

            :root.dark & {
              background: linear-gradient(135deg, #409eff 0%, #64b5f6 100%);
              color: #ffffff !important;
              box-shadow: 0 4px 12px rgba(64, 158, 255, 0.5);
            }
          }

          &:active {
            transform: translateY(0);
          }
        }

        .streaming-text {
          .cursor {
            animation: blink 1.2s infinite;
            color: #ffe778;
            font-weight: bold;
            margin-left: 2px;
            font-size: 18px;
          }

          .ai-thinking {
            display: flex;
            align-items: center;
            gap: 15px;
            color: #666;
            font-style: italic;

            .thinking-text {
              font-size: 14px;
              color: #888;
              font-weight: 500;
            }

            .thinking-dots {
              display: flex;
              gap: 6px;

              span {
                width: 8px;
                height: 8px;
                background: linear-gradient(135deg, #d4c5a9, #ffe778);
                border-radius: 50%;
                animation: thinking-bounce 1.4s ease-in-out infinite both;

                &:nth-child(1) {
                  animation-delay: -0.32s;
                }
                &:nth-child(2) {
                  animation-delay: -0.16s;
                }
                &:nth-child(3) {
                  animation-delay: 0s;
                }
              }
            }
          }
        }
      }
    }

    .loading-message {
      display: flex;
      justify-content: flex-start;
      align-items: flex-end;
      gap: 12px;
      margin-bottom: 20px;

      .ai-avatar {
        animation: pulse 2s ease-in-out infinite;
      }

      .ai-content {
        background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
        border-radius: 20px 20px 20px 8px;
        padding: 16px 20px;
        border: 1px solid rgba(200, 162, 200, 0.2);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

        .loading-container {
          display: flex;
          align-items: center;
          gap: 12px;

          .loading-text {
            font-size: 14px;
            color: #666;
            font-weight: 500;
          }

          .loading-dots {
            display: flex;
            gap: 4px;

            span {
              width: 6px;
              height: 6px;
              background: linear-gradient(135deg, #d4c5a9, #ffe778);
              border-radius: 50%;
              animation: loading-bounce 1.4s ease-in-out infinite both;

              &:nth-child(1) {
                animation-delay: -0.32s;
              }
              &:nth-child(2) {
                animation-delay: -0.16s;
              }
              &:nth-child(3) {
                animation-delay: 0s;
              }
            }
          }
        }
      }
    }
  }

  .input-area {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: var(--glass-bg);
    backdrop-filter: blur(var(--glass-blur));
    border-top: 1px solid var(--glass-border);
    padding: 16px 20px;
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08), 0 -1px 3px rgba(0, 0, 0, 0.05);

    /* 深色模式下的输入区域 */
    :root.dark & {
      background: linear-gradient(
        180deg,
        rgba(26, 26, 26, 0.95) 0%,
        rgba(26, 26, 26, 1) 100%
      );
      border-top: 1px solid rgba(191, 155, 48, 0.3);
      box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.5), 0 -1px 3px rgba(0, 0, 0, 0.3);
    }

    .ai-status-tip {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      margin-bottom: 12px;
      padding: 12px 16px;
      background: linear-gradient(
        135deg,
        rgba(255, 231, 120, 0.1) 0%,
        rgba(212, 197, 169, 0.1) 100%
      );
      border: 1px solid rgba(255, 231, 120, 0.2);
      border-radius: 16px;
      backdrop-filter: blur(10px);
      animation: statusTipFadeIn 0.3s ease-out;

      /* 深色模式下的状态提示 */
      :root.dark & {
        background: linear-gradient(
          135deg,
          rgba(191, 155, 48, 0.15) 0%,
          rgba(212, 160, 23, 0.15) 100%
        );
        border: 1px solid rgba(191, 155, 48, 0.3);
      }

      .status-indicator {
        display: flex;
        align-items: center;
        gap: 8px;

        .indicator-dot {
          width: 8px;
          height: 8px;
          background: linear-gradient(135deg, #ffe778, #d4c5a9);
          border-radius: 50%;
          animation: statusPulse 1.5s ease-in-out infinite;
        }

        .status-text {
          font-size: 14px;
          font-weight: 500;
          color: #666;
        }
      }

      .wait-tip {
        font-size: 12px;
        color: #999;
        text-align: center;
      }
    }

    .input-container {
      .input-wrapper {
        position: relative;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 28px;
        border: 2px solid transparent;
        background-clip: padding-box;
        box-shadow: var(--glass-shadow);
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;

        &.disabled {
          opacity: 0.7;
          background: linear-gradient(135deg, #f5f5f5 0%, #eeeeee 100%);
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          cursor: not-allowed;
        }

        .input-decoration {
          position: absolute;
          top: -2px;
          left: -2px;
          right: -2px;
          bottom: -2px;
          background: linear-gradient(
            135deg,
            var(--assistant-gradient-start) 0%,
            var(--assistant-gradient-end) 100%
          );
          border-radius: 28px;
          z-index: -1;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        &:focus-within {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(200, 162, 200, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);

          .input-decoration {
            opacity: 1;
          }
        }

        .input-field {
          background: transparent;
          border: none;
          padding-right: 90px;

          :deep(.van-field__control) {
            background: transparent;
            border: none;
            padding: 18px 24px;
            font-size: 15px;
            line-height: 1.6;
            min-height: 28px;
            max-height: 140px;
            color: #2c2c2c;
            font-weight: 500;
            transition: all 0.3s ease;

            &::placeholder {
              color: #999;
              font-weight: 400;
              transition: color 0.3s ease;
            }

            &:disabled {
              color: #aaa;
              cursor: not-allowed;
              background: rgba(0, 0, 0, 0.02);

              &::placeholder {
                color: #ccc;
              }
            }
          }

          :deep(.van-field__word-limit) {
            color: #aaa;
            font-size: 11px;
            margin: 0 100px 8px 0;
            text-align: right;
          }
        }

        .send-button,
        .stop-button {
          position: absolute;
          right: 8px;
          top: 35%;
          transform: translateY(-50%);
          min-width: 72px;
          height: 40px;
          border-radius: 20px;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-weight: 600;

          .send-text,
          .stop-text {
            font-size: 14px;
            white-space: nowrap;
          }
        }

        .send-button {
          background: linear-gradient(
            135deg,
            var(--assistant-gradient-start) 0%,
            var(--assistant-gradient-end) 100%
          );
          box-shadow: var(--glass-shadow);

          .send-text {
            color: #2c2c2c;
          }

          .van-icon {
            color: #2c2c2c;
          }

          &:hover:not(:disabled) {
            transform: translateY(-50%) scale(1.05);
            box-shadow: var(--glass-shadow);
            background: linear-gradient(
              135deg,
              var(--assistant-gradient-end) 0%,
              var(--assistant-gradient-start) 100%
            );
          }

          &:active:not(:disabled) {
            transform: translateY(-50%) scale(0.98);
            box-shadow: 0 2px 10px rgba(212, 197, 169, 0.3),
              inset 0 1px 0 rgba(255, 255, 255, 0.2);
          }

          &:disabled {
            opacity: 0.6;
            background: linear-gradient(135deg, #e0e0e0 0%, #d0d0d0 100%);
            cursor: not-allowed;
            transform: translateY(-50%);
            box-shadow: none;

            .send-text,
            .van-icon {
              color: #000000;
            }
          }
        }

        .stop-button {
          background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
          box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);

          .stop-text,
          .van-icon {
            color: #fff;
          }

          &:hover {
            transform: translateY(-50%) scale(1.05);
            box-shadow: 0 6px 20px rgba(255, 107, 107, 0.5),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
            background: linear-gradient(135deg, #ee5a52 0%, #ff6b6b 100%);
          }

          &:active {
            transform: translateY(-50%) scale(0.98);
            box-shadow: 0 2px 10px rgba(255, 107, 107, 0.3),
              inset 0 1px 0 rgba(255, 255, 255, 0.2);
          }
        }
      }
    }
  }
}

// 动画定义
@keyframes gradient-flow {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px) rotate(0deg);
  }
  33% {
    transform: translateY(-10px) rotate(1deg);
  }
  66% {
    transform: translateY(-5px) rotate(-1deg);
  }
}

@keyframes sparkle {
  0%,
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.2) rotate(180deg);
  }
}

@keyframes twinkle {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.8;
  }
}

@keyframes avatarPulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.2;
  }
}

@keyframes thinking-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}

@keyframes loading-bounce {
  0%,
  80%,
  100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes statusTipFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes statusPulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.2);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .ai-assistant-container {
    .chat-history {
      padding: 16px 12px;

      .welcome-message {
        padding: 20px 16px;

        .welcome-title {
          font-size: 28px;
        }

        .welcome-subtitle {
          font-size: 15px;
          max-width: 280px;
        }
      }

      .message-item {
        .user-message .user-content,
        .ai-message .ai-content {
          max-width: 85%;
        }
      }
    }

    .input-area {
      padding: 12px 16px;
      padding-bottom: calc(12px + env(safe-area-inset-bottom));
    }
  }
}
</style>

<template>
  <div class="ai-assistant-container">
    <!-- 顶部装饰条 -->
    <div class="top-decoration"></div>

    <!-- 聊天历史区域 -->
    <div ref="chatHistory" class="chat-history">
      <!-- 对话管理按钮（仅在有消息时显示） -->
      <div v-if="chatMessages.length > 0" class="chat-controls">
        <button
          class="clear-chat-btn"
          @click="handleClearSession"
          title="开始新对话"
          aria-label="清空当前对话并开始新对话"
        >
          <van-icon name="delete-o" size="16" />
          <span>清空对话</span>
        </button>
      </div>
      <!-- 欢迎消息 -->
      <div v-if="chatMessages.length === 0" class="welcome-message">
        <!-- 位置状态（集成在欢迎区域内） -->
        <div class="location-badge" @click="handleLocationClick">
          <!-- 定位中 -->
          <template v-if="locationStatus === 'loading'">
            <van-loading size="12" color="#d4c5a9" />
            <span>定位中...</span>
          </template>
          <!-- 已定位 -->
          <template v-else-if="locationStatus === 'success' && userLocation">
            <van-icon name="location-o" size="14" color="#d4c5a9" />
            <span>{{ getShortLocationDesc() || "已定位" }}</span>
            <van-icon
              name="replay"
              size="10"
              color="#999"
              class="refresh-icon"
            />
          </template>
          <!-- 未定位 -->
          <template v-else>
            <van-icon name="location-o" size="14" color="#999" />
            <span class="location-disabled">点击定位</span>
          </template>
        </div>

        <div class="welcome-icon">
          <van-icon name="chat-o" size="40" color="#fff" />
          <div class="icon-sparkle"></div>
        </div>
        <h1 class="welcome-title">AI智能助手</h1>
        <p class="welcome-subtitle">您好！我是小易，请问有什么可以帮您？</p>

        <!-- 快捷问题入口 -->
        <div class="quick-questions">
          <div class="quick-list">
            <button
              v-for="(question, index) in quickQuestions"
              :key="index"
              class="quick-btn"
              @click="handleQuickQuestion(question)"
            >
              {{ question }}
            </button>
          </div>
        </div>
      </div>

      <!-- 聊天消息 -->
      <div
        v-for="(message, index) in chatMessages"
        :key="index"
        class="message-item fade-in"
      >
        <!-- 用户消息 -->
        <div v-if="message.role === 'user'" class="user-message">
          <div class="user-content">
            <div class="message-text">{{ message.content }}</div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
          <div class="user-avatar">
            <van-icon name="user-o" size="20" />
          </div>
        </div>

        <!-- AI消息 -->
        <div v-else class="ai-message">
          <div class="ai-avatar" :class="{ loading: message.isStreaming }">
            <van-icon name="service-o" size="20" color="#fff" />
            <div v-if="message.isStreaming" class="avatar-pulse"></div>
          </div>
          <div class="ai-content">
            <div class="message-content" @click="handleMessageClick">
              <div class="streaming-text" aria-live="polite" aria-atomic="true">
                <span v-html="formatMessage(message.content)"></span>
                <span v-if="message.isStreaming" class="cursor">|</span>
              </div>
            </div>
            <div v-if="!message.isStreaming" class="message-time">
              {{ formatTime(message.timestamp) }}
            </div>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="isLoading && !isStreaming" class="loading-message">
        <div class="ai-avatar">
          <van-icon name="service-o" size="20" color="#fff" />
        </div>
        <div class="ai-content">
          <div class="loading-container">
            <span class="loading-text">AI正在检索中，请耐心等待~</span>
            <div class="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <!-- AI回答状态提示 -->
      <div
        v-if="isLoading || isStreaming"
        class="ai-status-tip"
        role="status"
        aria-live="polite"
      >
        <div class="status-indicator">
          <div class="indicator-dot"></div>
          <span class="status-text">
            {{ isStreaming ? "AI正在回答中..." : "AI正在思考中..." }}
          </span>
        </div>
        <span class="wait-tip">请等待回答完成后再提问</span>
      </div>

      <div class="input-container">
        <div
          class="input-wrapper"
          :class="{ disabled: isLoading || isStreaming }"
        >
          <div class="input-decoration"></div>
          <van-field
            v-model="inputMessage"
            class="input-field"
            type="textarea"
            placeholder="请输入您的问题..."
            rows="1"
            autosize
            maxlength="1000"
            show-word-limit
            :disabled="isLoading || isStreaming"
            @keyup.enter="handleSend"
          />

          <button
            v-if="!isLoading && !isStreaming"
            class="send-button"
            :disabled="!inputMessage.trim()"
            @click="handleSend"
            aria-label="发送消息"
          >
            <van-icon name="send" size="16" />
            <span class="send-text">发送</span>
          </button>

          <button
            v-else
            class="stop-button"
            @click="handleStop"
            aria-label="停止生成"
          >
            <van-icon name="pause" size="16" />
            <span class="stop-text">停止</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ref,
  reactive,
  nextTick,
  onMounted,
  watch,
  onBeforeUnmount
} from "vue";
import { showToast, showConfirmDialog } from "vant";
import { useRouter } from "vue-router";
import { callAiChatStream, type UserLocationInfo } from "@/api/ai";
import { getOrCreateSessionId, clearSessionId } from "@/utils";
import { useGeolocation } from "@/composables/useGeolocation";

const router = useRouter();

// 对话历史存储键名
const CHAT_HISTORY_KEY = "ai_chat_history";
const CHAT_HISTORY_MAX_AGE = 24 * 60 * 60 * 1000; // 24小时过期

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

// 响应式数据
const chatMessages = ref<ChatMessage[]>([]);
const inputMessage = ref("");
const isLoading = ref(false);
const isStreaming = ref(false);
const chatHistory = ref<HTMLElement>();
const abortController = ref<AbortController | null>(null);
const sessionId = ref<string>(""); // 会话ID

// 位置相关
const {
  location: userLocation,
  status: locationStatus,
  getLocationWithCache,
  getShortLocationDesc,
  getLocation
} = useGeolocation();
const userLocationInfo = ref<UserLocationInfo | undefined>(undefined);

// 快捷问题列表
const quickQuestions = ref<string[]>([
  "推荐附近的房源",
  "1500元以下的房间",
  "押一付一的房源",
  "朝南的房间有哪些"
]);

/**
 * @description 保存对话历史到本地存储
 */
const saveChatHistory = () => {
  try {
    // 过滤掉正在流式输出的消息
    const messagesToSave = chatMessages.value.filter(msg => !msg.isStreaming);

    if (messagesToSave.length === 0) {
      localStorage.removeItem(CHAT_HISTORY_KEY);
      return;
    }

    const historyData = {
      sessionId: sessionId.value,
      messages: messagesToSave,
      savedAt: Date.now()
    };

    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(historyData));
  } catch (error) {
    console.warn("保存对话历史失败:", error);
  }
};

/**
 * @description 从本地存储加载对话历史
 */
const loadChatHistory = () => {
  try {
    const stored = localStorage.getItem(CHAT_HISTORY_KEY);
    if (!stored) return;

    const historyData = JSON.parse(stored);

    // 检查是否过期
    if (Date.now() - historyData.savedAt > CHAT_HISTORY_MAX_AGE) {
      localStorage.removeItem(CHAT_HISTORY_KEY);
      return;
    }

    // 检查sessionId是否匹配
    if (
      historyData.sessionId === sessionId.value &&
      historyData.messages?.length > 0
    ) {
      chatMessages.value = historyData.messages;
      console.log("已恢复对话历史:", historyData.messages.length, "条消息");
    }
  } catch (error) {
    console.warn("加载对话历史失败:", error);
    localStorage.removeItem(CHAT_HISTORY_KEY);
  }
};

/**
 * @description 清除本地存储的对话历史
 */
const clearChatHistory = () => {
  try {
    localStorage.removeItem(CHAT_HISTORY_KEY);
  } catch (error) {
    console.warn("清除对话历史失败:", error);
  }
};

/**
 * @description 监听对话消息变化，自动保存
 */
watch(
  chatMessages,
  () => {
    // 延迟保存，避免频繁写入
    saveChatHistory();
  },
  { deep: true }
);

/**
 * @description 跳转到房间详情页
 * @param roomId 房间ID
 */
const goToRoomDetail = (roomId: number | string) => {
  router.push(`/room/${roomId}`);
};

/**
 * @description 跳转到公寓详情页
 * @param apartmentId 公寓ID
 */
const goToApartmentDetail = (apartmentId: number | string) => {
  router.push(`/apartment/${apartmentId}`);
};

/**
 * @description 处理AI消息内容点击事件（事件委托）
 * @param event 点击事件
 */
const handleMessageClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;

  // 检查是否点击了房间链接
  if (target.classList.contains("room-link")) {
    const roomId = target.getAttribute("data-room-id");
    if (roomId) {
      goToRoomDetail(roomId);
    }
    return;
  }

  // 检查是否点击了公寓链接
  if (target.classList.contains("apartment-link")) {
    const apartmentId = target.getAttribute("data-apartment-id");
    if (apartmentId) {
      goToApartmentDetail(apartmentId);
    }
    return;
  }

  // 检查父元素（处理点击span内部元素的情况）
  const parentRoom = target.closest(".room-link") as HTMLElement;
  if (parentRoom) {
    const roomId = parentRoom.getAttribute("data-room-id");
    if (roomId) {
      goToRoomDetail(roomId);
    }
    return;
  }

  const parentApartment = target.closest(".apartment-link") as HTMLElement;
  if (parentApartment) {
    const apartmentId = parentApartment.getAttribute("data-apartment-id");
    if (apartmentId) {
      goToApartmentDetail(apartmentId);
    }
    return;
  }
};

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (chatHistory.value) {
    chatHistory.value.scrollTop = chatHistory.value.scrollHeight;
  }
};

// 格式化时间
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  });
};

/**
 * @description 格式化AI消息内容，将Markdown格式转换为HTML并美化显示
 * @param content 原始消息内容
 * @returns 格式化后的HTML内容
 */
const formatMessage = (content: string) => {
  if (!content) return "";

  // 添加调试日志
  console.log("原始内容:", content);

  let formatted = content;

  // 先处理形如 "- [文件名](图片地址)" 的图片列表，去掉数据库文件名前缀，只保留位置名称
  formatted = formatted.replace(
    /-\s*\[([^\]]+?)\]\s*\(([^)]+\.(?:jpg|jpeg|png|gif|webp))\)/gi,
    (match, fullName, url) => {
      const fileName = (fullName || "").trim();
      const baseName = fileName.replace(/\.(jpg|jpeg|png|gif|webp)$/i, "");
      const parts = baseName.split("-");
      let labelParts = parts.slice(1);

      // 如果最后一段是纯数字（例如 房间-厨房-2），则去掉编号，只保留位置名称
      if (
        labelParts.length > 1 &&
        /^\d+$/.test(labelParts[labelParts.length - 1])
      ) {
        labelParts = labelParts.slice(0, -1);
      }

      const label = labelParts.join("-") || baseName || "房间图片";

      return `<div style="margin: 16px 0; text-align: center;"><div style="font-size: 14px; font-weight: 500; color: #555; margin-bottom: 8px;">${label}：</div><img src="${url}" alt="${label}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"></div>`;
    }
  );

  // 处理Markdown格式的图片链接：![alt](url)
  // 提取文件名中的位置信息作为标题
  formatted = formatted.replace(
    /!\[([^\]]*)\]\(([^)]+\.(jpg|jpeg|png|gif|webp))\)/gi,
    (match, alt, url) => {
      // 从URL中提取文件名
      const fileName = url.split("/").pop() || "";
      // 从文件名中提取位置信息（如"房间-厨房-1.jpg"中的"厨房"）
      const locationMatch = fileName.match(
        /房间-(.*?)-\d+\.(jpg|jpeg|png|gif|webp)$/i
      );
      const location = locationMatch ? locationMatch[1] : alt || "房间图片";

      return `<div style="margin: 16px 0; text-align: center;"><div style="font-size: 14px; font-weight: 500; color: #555; margin-bottom: 8px;">${location}：</div><img src="${url}" alt="${
        alt || fileName
      }" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"></div>`;
    }
  );

  // 处理独立的图片URL（没有Markdown格式的）
  // 更精确的正则表达式，避免匹配已经处理过的图片标签
  formatted = formatted.replace(
    /(?<!["'=])\b(https?:\/\/[^\s]+\.(?:jpg|jpeg|png|gif|webp))\b(?![^<]*>)/gi,
    (match, url) => {
      // 从URL中提取文件名
      const fileName = url.split("/").pop() || "";
      // 从文件名中提取位置信息（如"房间-厨房-1.jpg"中的"厨房"）
      const locationMatch = fileName.match(
        /房间-(.*?)-\d+\.(jpg|jpeg|png|gif|webp)$/i
      );
      const location = locationMatch ? locationMatch[1] : "房间图片";

      return `<div style="margin: 16px 0; text-align: center;"><div style="font-size: 14px; font-weight: 500; color: #555; margin-bottom: 8px;">${location}：</div><img src="${url}" alt="${fileName}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"></div>`;
    }
  );

  // 首先处理图片描述文本块，将"房间图片："后面的图片链接转换为更友好的格式
  formatted = formatted.replace(
    /房间图片：\s*(?:<br>)?\s*(-\s*\[房间-([^\]]+)-\d+\.(?:jpg|jpeg|png|gif|webp)\]\s*\(([^)]+)\)\s*(?:<br>)?\s*)+/gi,
    (match, _, location, url) => {
      return `房间图片：<br><div style="margin: 12px 0; text-align: center;"><div style="font-size: 14px; font-weight: 500; color: #555; margin-bottom: 8px;">${location}：</div><img src="${url}" alt="房间-${location}" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);"></div><br>`;
    }
  );

  // 清理可能残留的单独图片列表项
  formatted = formatted.replace(
    /-\s*\[房间-[^]]*?\]\s*\(.*?\)\s*(?:<br>)?/gi,
    ""
  );

  // 处理换行（支持\r\n和\n）
  formatted = formatted.replace(/\r?\n/g, "<br>");

  // 处理Markdown格式
  // 处理标题（### 、## 、#）- 按从长到短的顺序处理，避免冲突
  formatted = formatted.replace(
    /^###\s*(.+?)(<br>|$)/gm,
    '<h3 style="font-size: 16px; font-weight: 600; margin: 12px 0 8px 0; color: #333; line-height: 1.4; display: block;">📍 $1</h3><br>'
  );
  formatted = formatted.replace(
    /^##\s*(.+?)(<br>|$)/gm,
    '<h2 style="font-size: 18px; font-weight: 700; margin: 16px 0 10px 0; color: #2c2c2c; line-height: 1.3; display: block;">🏠 $1</h2><br>'
  );
  formatted = formatted.replace(
    /^#\s*(.+?)(<br>|$)/gm,
    '<h1 style="font-size: 20px; font-weight: 800; margin: 20px 0 12px 0; color: #1a1a1a; line-height: 1.2; display: block;">$1</h1><br>'
  );

  // 处理带粗体的列表项（- **内容**: 值）
  formatted = formatted.replace(
    /^-\s*\*\*(.+?)\*\*\s*:\s*(.+?)(<br>|$)/gm,
    '<div style="margin: 8px 0; padding: 8px 12px; background: rgba(232, 233, 234, 0.08); border-radius: 6px; border-left: 3px solid #d1d3d6; display: block;"><strong style="color: #2c2c2c; font-weight: 600;">$1:</strong> <span style="color: #555; margin-left: 4px;">$2</span></div><br>'
  );

  // 处理普通无序列表（- 开头）
  formatted = formatted.replace(
    /^-\s+(.+?)(<br>|$)/gm,
    '<div style="margin: 6px 0; padding-left: 16px; position: relative; line-height: 1.5; display: block;"><span style="position: absolute; left: 0; color: #d1d3d6; font-weight: bold;">•</span>$1</div><br>'
  );

  // 处理粗体文本（**文本**）
  formatted = formatted.replace(
    /\*\*(.+?)\*\*/g,
    '<strong style="color: #2c2c2c; font-weight: 600;">$1</strong>'
  );

  // 处理斜体文本（*文本*）
  formatted = formatted.replace(
    /\*(.+?)\*/g,
    '<em style="color: #555; font-style: italic;">$1</em>'
  );

  // 处理电话号码
  formatted = formatted.replace(
    /(1[3-9]\d{9})/g,
    '<a href="tel:$1" style="color: #666; text-decoration: none; border-bottom: 1px dashed #999; padding: 2px 4px; border-radius: 3px; background: rgba(232, 233, 234, 0.05);">📞 $1</a>'
  );

  // 处理地址信息
  formatted = formatted.replace(
    /(.*[市区县].*[路街道巷弄].*[号栋].*)/g,
    '<span style="color: #555; background: rgba(232, 233, 234, 0.08); padding: 3px 8px; border-radius: 4px; display: inline-block; margin: 2px 0;">📍 $1</span>'
  );

  // 处理价格信息
  formatted = formatted.replace(
    /(\d+)元/g,
    '<span style="color: #e74c3c; font-weight: 600; background: rgba(231, 76, 60, 0.1); padding: 2px 6px; border-radius: 3px;">¥$1</span>'
  );

  // 处理状态信息
  formatted = formatted.replace(
    /状态：\s*(已发布|待出租|已租出)/g,
    '状态： <span style="color: #27ae60; background: rgba(39, 174, 96, 0.1); padding: 2px 6px; border-radius: 3px; font-weight: 500;">$1</span>'
  );

  // 处理房间ID链接 - 将"房间ID: 123"或"roomId: 123"转换为可点击的链接
  formatted = formatted.replace(
    /(?:房间ID|roomId|房间编号)\s*[:：]\s*(\d+)/gi,
    '<span class="room-link" data-room-id="$1">🏠 房间ID: $1 👉查看详情</span>'
  );

  // 处理公寓ID链接 - 将"公寓ID: 123"或"apartmentId: 123"转换为可点击的链接
  formatted = formatted.replace(
    /(?:公寓ID|apartmentId|公寓编号)\s*[:：]\s*(\d+)/gi,
    '<span class="apartment-link" data-apartment-id="$1">🏢 公寓ID: $1 👉查看详情</span>'
  );

  // 清理残留的Markdown符号
  // 清理残留的标题符号（#）
  formatted = formatted.replace(/^#{1,6}\s*/gm, "");

  // 清理残留的列表符号（-）但保留已经转换的内容
  formatted = formatted.replace(/^-\s+/gm, "");

  // 清理残留的粗体符号（**）
  formatted = formatted.replace(/\*\*/g, "");

  // 清理残留的斜体符号（*）
  formatted = formatted.replace(/\*/g, "");

  // 清理多余的换行
  formatted = formatted.replace(/<br><br><br>/g, "<br><br>");

  // 清理开头和结尾的空行
  formatted = formatted.replace(/^<br>+|<br>+$/g, "");

  // 特别清理可能残留的图片标签属性文本
  formatted = formatted.replace(
    /&quot;\s+alt=&quot;[^&]*?&quot;\s+style=&quot;[^&]*?&quot;/gi,
    '">'
  );

  // 清理HTML实体编码的残留文本
  formatted = formatted.replace(
    /&quot; alt=&quot;[^&]*?&quot; style=&quot;[^&]*?&quot;&gt;/gi,
    '">'
  );

  // 清理可能残留的HTML属性代码
  formatted = formatted.replace(/\s+alt="[^"]*"\s+style="[^"]*">/g, '">');

  // 调试日志
  console.log("格式化后内容:", formatted);

  return formatted;
};

// 流式API调用
// 处理流式响应
const handleStreamResponse = async (
  response: Response,
  messageIndex: number
) => {
  if (!response.body) {
    throw new Error("No response body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let accumulatedContent = ""; // 累积的完整内容

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      accumulatedContent += chunk; // 累积所有接收到的内容

      // 更新显示内容为累积的完整内容
      chatMessages.value[messageIndex].content = accumulatedContent;
      await nextTick(); // 确保 DOM 更新
      await scrollToBottom();

      // 添加一个小延迟来控制显示速度
      await new Promise(resolve => setTimeout(resolve, 30));
    }
  } finally {
    reader.releaseLock();
    chatMessages.value[messageIndex].isStreaming = false;
    chatMessages.value[messageIndex].timestamp = Date.now();
    isStreaming.value = false;
    isLoading.value = false;
    await scrollToBottom();
  }
};

// 发送消息
const handleSend = async () => {
  const message = inputMessage.value.trim();
  if (!message) return;

  // 防止在AI回答过程中发送新消息
  if (isLoading.value || isStreaming.value) {
    showToast("请等待AI回答完成后再发送新消息");
    return;
  }

  // 添加用户消息
  chatMessages.value.push({
    role: "user",
    content: message,
    timestamp: Date.now()
  });

  inputMessage.value = "";
  await scrollToBottom();

  // 创建AI消息占位符
  const aiMessageIndex = chatMessages.value.length;
  chatMessages.value.push({
    role: "assistant",
    content: "",
    timestamp: Date.now(),
    isStreaming: true
  });

  isLoading.value = true;
  isStreaming.value = true;
  await scrollToBottom();

  try {
    // 创建新的AbortController
    abortController.value = new AbortController();

    const response = await callAiChatStream(
      message,
      sessionId.value,
      abortController.value.signal,
      userLocationInfo.value
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    await handleStreamResponse(response, aiMessageIndex);
  } catch (error: any) {
    console.error("AI聊天错误:", error);

    if (error.name === "AbortError") {
      chatMessages.value[aiMessageIndex].content = "对话已被中止。";
      chatMessages.value[aiMessageIndex].isStreaming = false;
      chatMessages.value[aiMessageIndex].timestamp = Date.now();
    } else {
      chatMessages.value[aiMessageIndex].content =
        "抱歉，服务暂时不可用，请稍后再试。";
      chatMessages.value[aiMessageIndex].isStreaming = false;
      chatMessages.value[aiMessageIndex].timestamp = Date.now();
      showToast("发送失败，请重试");
    }

    isLoading.value = false;
    isStreaming.value = false;
    await scrollToBottom();
  }
};

// 停止生成
const handleStop = () => {
  if (abortController.value) {
    abortController.value.abort();
    abortController.value = null;
  }
  isLoading.value = false;
  isStreaming.value = false;
};

// 清除会话，开始新对话
const handleClearSession = async () => {
  // 弹出确认对话框
  try {
    await showConfirmDialog({
      title: "清空对话",
      message: "确定要清空当前对话吗？历史记录将被删除。",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      confirmButtonColor: "#d4c5a9"
    });

    // 清除聊天记录
    chatMessages.value = [];

    // 清除本地存储的对话历史
    clearChatHistory();

    // 清除旧的sessionId，生成新的
    clearSessionId();
    sessionId.value = getOrCreateSessionId();

    console.log("新的AI助手会话ID:", sessionId.value);
    showToast("已开始新对话");
  } catch {
    // 用户取消
  }
};

/**
 * @description 初始化用户位置信息
 * 在页面加载时自动获取用户位置，用于AI对话上下文
 */
const initUserLocation = async () => {
  try {
    // 尝试获取用户位置（优先从缓存获取，静默获取不显示提示）
    const location = await getLocationWithCache(false, false);

    if (location) {
      // 构建位置信息对象（即使没有地址信息，也传递经纬度）
      userLocationInfo.value = {
        latitude: location.latitude,
        longitude: location.longitude,
        province: location.province || undefined,
        city: location.city || undefined,
        district: location.district || undefined,
        address: location.address || undefined
      };

      const locationDesc = getShortLocationDesc();
      if (locationDesc) {
        console.log("用户位置已获取:", locationDesc, userLocationInfo.value);
      } else {
        console.log("用户位置已获取（仅经纬度）:", userLocationInfo.value);
      }
    } else {
      console.log("未能获取用户位置，AI将在对话中询问");
    }
  } catch (error) {
    console.warn("获取用户位置失败:", error);
  }
};

// 组件挂载
onMounted(async () => {
  // 初始化会话ID
  sessionId.value = getOrCreateSessionId();
  console.log("AI助手会话ID:", sessionId.value);

  // 加载对话历史
  loadChatHistory();

  // 初始化用户位置（异步执行，不阻塞页面加载）
  initUserLocation();

  // 滚动到底部（延迟执行，确保DOM已渲染）
  await nextTick();
  scrollToBottom();
});

/**
 * @description 处理快捷问题点击，填充并发送预设问题
 * @param question 预设问题文本
 */
const handleQuickQuestion = async (question: string) => {
  // 如果正在加载或流式输出中，不处理
  if (isLoading.value || isStreaming.value) {
    showToast("请等待AI回答完成");
    return;
  }

  // 填充输入框并发送
  inputMessage.value = question;
  await nextTick();
  handleSend();
};

/**
 * @description 处理位置栏点击，刷新或请求定位
 */
const handleLocationClick = async () => {
  // 如果正在定位中，不处理
  if (locationStatus.value === "loading") {
    return;
  }

  showToast("正在获取位置...");

  try {
    // 强制刷新位置
    const location = await getLocation(true);

    if (location) {
      // 更新位置信息
      userLocationInfo.value = {
        latitude: location.latitude,
        longitude: location.longitude,
        province: location.province,
        city: location.city,
        district: location.district,
        address: location.address
      };

      // 直接从返回的location构建位置描述，而不是使用getShortLocationDesc
      let locationDesc = "";
      if (location.city && location.district) {
        locationDesc = `${location.city}${location.district}`;
      } else if (location.city) {
        locationDesc = location.city;
      } else if (location.province) {
        locationDesc = location.province;
      }

      showToast(`已定位到: ${locationDesc || "未知位置"}`);
    } else {
      showToast("获取位置失败，请检查定位权限");
    }
  } catch (error) {
    console.warn("获取位置失败:", error);
    showToast("获取位置失败");
  }
};
</script>
    
